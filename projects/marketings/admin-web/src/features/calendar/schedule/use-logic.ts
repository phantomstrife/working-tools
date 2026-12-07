import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

import {
   getMemberChannelTopic,
   getTeamChannelTopic,
   REALTIME_LIMITS,
} from '@admin-web/adapters/realtime/constants';
import { getLocalizedLabel } from '@admin-web/constants/marketing-workflow';
import { useDeepState } from '@admin-web/hooks/deep-state';
import { useRealtimeSync } from '@admin-web/hooks/realtime-sync';
import { useTranslate } from '@admin-web/locale';
import { ROUTE } from '@admin-web/routes/constants';
import { useServicesTaskAttachmentList } from '@admin-web/services/task-attachment/list';
import { useServicesTaskSave } from '@admin-web/services/task/save';
import { useStoreModal } from '@admin-web/stores/modal';

import {
   buildMonthGrid,
   CALENDAR_DAY_MODAL_ID,
   CALENDAR_TASK_MODAL_ID,
   formatMonthHeading,
   getCurrentMonthStr,
   getTodayIsoDate,
   isTaskOverdue,
   resolveSpanEdge,
   shiftMonth,
} from './constants';

import type { RealtimeEventName } from '@admin-web/adapters/realtime/type';
import type * as Types from './type';

const CALENDAR_REALTIME_EVENTS: readonly RealtimeEventName[] = [
   'task_moved',
   'task_air_date_updated',
   'task_attachment_changed',
   'task_sync',
   'workflow_sync',
] as const;

export function useLogic(properties: Types.Properties) {
   const { mode, currentAccount, teams, selectedTeam, month, columns, brands, roster, tasks } = properties;

   const router = useRouter();
   const modalActions = useStoreModal((store) => store.actions);
   const [isPending, startTransition] = useTransition();

   const { translate, locale } = useTranslate({
      prefix: 'features.calendar',
   });

   const { translate: translateRoot } = useTranslate({
      prefix: '',
   });

   const [state, setState] = useDeepState<Types.State>({
      layout: 'month',
      search: '',
      columnFilter: '',
      assigneeFilter: '',
      brandFilter: '',
      showSpans: true,
      showAirDates: true,
      selectedDayIso: null,
      selectedTask: null,
      airDateDraft: '',
      isSavingAirDate: false,
      taskAttachments: [],
      isLoadingAttachments: false,
   });

   const todayIso = getTodayIsoDate();
   const weeks = useMemo(() => buildMonthGrid(month, todayIso), [month, todayIso]);
   const monthHeading = useMemo(() => formatMonthHeading(month, locale), [locale, month]);

   const columnLookup = useMemo(() => new Map(columns.map((col) => [col.id, col])), [columns]);

   const [overlay, setOverlay] = useState<Types.CalendarOverlayState>({
      baseRef: tasks,
      patches: {},
   });

   const refreshTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

   useEffect(() => {
      return () => {
         if (refreshTimerRef.current) {
            clearTimeout(refreshTimerRef.current);
         }
      };
   }, []);

   const scheduleRefresh = useCallback(() => {
      if (refreshTimerRef.current) {
         clearTimeout(refreshTimerRef.current);
      }
      refreshTimerRef.current = setTimeout(() => {
         refreshTimerRef.current = null;
         router.refresh();
      }, REALTIME_LIMITS.REFRESH_DEBOUNCE_MS);
   }, [router]);

   const applyTaskPatch = useCallback(
      (
         taskId: string,
         updater: (prev?: Types.CalendarTaskLivePatch) => Types.CalendarTaskLivePatch | null,
      ) => {
         setOverlay((current) => {
            const basePatches = current.baseRef === tasks ? current.patches : {};
            const nextPatch = updater(basePatches[taskId]);
            const nextPatches = { ...basePatches };

            if (nextPatch === null) {
               delete nextPatches[taskId];
            } else {
               nextPatches[taskId] = nextPatch;
            }

            return {
               baseRef: tasks,
               patches: nextPatches,
            };
         });
      },
      [tasks],
   );

   const liveTasks = useMemo(() => {
      if (overlay.baseRef !== tasks || Object.keys(overlay.patches).length === 0) {
         return tasks;
      }

      return tasks.map((task) => {
         const patch = overlay.patches[task.id];
         if (!patch) {
            return task;
         }

         const nextColumnId = patch.column_id ?? task.column_id;
         return {
            ...task,
            column_id: nextColumnId,
            column: patch.column_id ? (columnLookup.get(patch.column_id) ?? task.column) : task.column,
            submitted_at: patch.submitted_at !== undefined ? patch.submitted_at : task.submitted_at,
            air_date: patch.air_date !== undefined ? patch.air_date : task.air_date,
            attachmentCount: Math.max(0, task.attachmentCount + (patch.attachmentDelta ?? 0)),
         };
      });
   }, [columnLookup, overlay, tasks]);

   const realtimeTopics = useMemo(() => {
      if (!selectedTeam) {
         return [];
      }
      return mode === 'leader'
         ? [getTeamChannelTopic(selectedTeam.id)]
         : [getMemberChannelTopic(currentAccount.account.id)];
   }, [currentAccount.account.id, mode, selectedTeam]);

   const { status: realtimeStatus } = useRealtimeSync({
      topics: realtimeTopics,
      events: CALENDAR_REALTIME_EVENTS,
      enabled: Boolean(selectedTeam),
      onReconnectSync: scheduleRefresh,
      onEvent: (incoming) => {
         if (selectedTeam && incoming.payload.teamId !== selectedTeam.id) {
            return;
         }

         if (incoming.event === 'task_air_date_updated') {
            const existsLocally = tasks.some((t) => t.id === incoming.payload.taskId);
            if (!existsLocally) {
               scheduleRefresh();
               return;
            }
            applyTaskPatch(incoming.payload.taskId, (prev) => ({
               ...prev,
               air_date: incoming.payload.airDate,
            }));
            return;
         }

         if (incoming.event === 'task_moved') {
            applyTaskPatch(incoming.payload.taskId, (prev) => ({
               ...prev,
               column_id: incoming.payload.columnId,
               submitted_at: incoming.payload.submittedAt,
            }));
            return;
         }

         if (incoming.event === 'task_attachment_changed') {
            applyTaskPatch(incoming.payload.taskId, (prev) => ({
               ...prev,
               attachmentDelta: (prev?.attachmentDelta ?? 0) + incoming.payload.delta,
            }));
            return;
         }

         if (incoming.event === 'task_sync' || incoming.event === 'workflow_sync') {
            scheduleRefresh();
         }
      },
   });

   const filteredTasks = useMemo(() => {
      const keyword = state.search.trim().toLowerCase();

      return liveTasks.filter((task) => {
         if (state.columnFilter && task.column_id !== state.columnFilter) {
            return false;
         }
         if (state.assigneeFilter && task.assignee_id !== state.assigneeFilter) {
            return false;
         }
         if (state.brandFilter && (task.brandName ?? '').toLowerCase() !== state.brandFilter.toLowerCase()) {
            return false;
         }
         if (keyword) {
            const haystack = [
               task.task_key,
               task.title,
               task.description ?? '',
               task.assignee?.full_name ?? '',
               task.reviewer?.full_name ?? '',
               task.brandName ?? '',
               task.stickyNoteTitle ?? '',
               task.submissionEventName ?? '',
            ]
               .join(' ')
               .toLowerCase();

            if (!haystack.includes(keyword)) {
               return false;
            }
         }
         return true;
      });
   }, [liveTasks, state.assigneeFilter, state.brandFilter, state.columnFilter, state.search]);

   const scheduleByDate = useMemo(() => {
      const map = new Map<string, Types.DaySchedule>();

      weeks.forEach((week) => {
         week.days.forEach((day) => {
            const spans: Types.DaySpanEntry[] = [];
            const airDates: Types.CalendarTaskItem[] = [];

            filteredTasks.forEach((task) => {
               if (state.showSpans && task.start_date <= day.isoDate && task.deadline >= day.isoDate) {
                  spans.push({
                     task,
                     edge: resolveSpanEdge(task, day.isoDate),
                     isOverdue: isTaskOverdue(task, todayIso),
                  });
               }
               if (state.showAirDates && task.air_date === day.isoDate) {
                  airDates.push(task);
               }
            });

            map.set(day.isoDate, { spans, airDates });
         });
      });

      return map;
   }, [filteredTasks, state.showAirDates, state.showSpans, todayIso, weeks]);

   const agendaDays = useMemo<Types.AgendaDayGroup[]>(() => {
      const byDate = new Map<string, Types.AgendaEntry[]>();

      const pushEntry = (isoDate: string, entry: Types.AgendaEntry) => {
         if (!isoDate.startsWith(month)) {
            return;
         }
         const existing = byDate.get(isoDate) ?? [];
         existing.push(entry);
         byDate.set(isoDate, existing);
      };

      filteredTasks.forEach((task) => {
         const overdue = isTaskOverdue(task, todayIso);

         if (state.showSpans) {
            pushEntry(task.start_date, {
               key: `${task.id}-start`,
               kind: 'start',
               task,
               isOverdue: false,
            });

            if (task.deadline !== task.start_date) {
               pushEntry(task.deadline, {
                  key: `${task.id}-deadline`,
                  kind: 'deadline',
                  task,
                  isOverdue: overdue,
               });
            }
         }

         if (state.showAirDates && task.air_date) {
            pushEntry(task.air_date, {
               key: `${task.id}-air`,
               kind: 'air_date',
               task,
               isOverdue: false,
            });
         }
      });

      return Array.from(byDate.entries())
         .sort((a, b) => a[0].localeCompare(b[0]))
         .map(([isoDate, entries]) => ({
            isoDate,
            isToday: isoDate === todayIso,
            entries,
         }));
   }, [filteredTasks, month, state.showAirDates, state.showSpans, todayIso]);

   const summaryStats = useMemo(() => {
      const deadlinesInMonth = filteredTasks.filter((t) => t.deadline.startsWith(month));
      const overdueCount = filteredTasks.filter((t) => isTaskOverdue(t, todayIso)).length;
      const airDatesInMonth = filteredTasks.filter((t) => Boolean(t.air_date?.startsWith(month))).length;
      const completedCount = filteredTasks.filter((t) => Boolean(t.column?.is_terminal)).length;

      return {
         totalTasks: filteredTasks.length,
         deadlinesCount: deadlinesInMonth.length,
         overdueCount,
         airDatesCount: airDatesInMonth,
         completedCount,
      };
   }, [filteredTasks, month, todayIso]);

   const buildCalendarUrl = (nextTeamId?: string, nextMonth?: string) => {
      const base = mode === 'leader' ? ROUTE.LEADER.CALENDAR : ROUTE.MEMBER.CALENDAR;
      const params = new URLSearchParams();
      if (nextTeamId) {
         params.set('teamId', nextTeamId);
      }
      if (nextMonth) {
         params.set('month', nextMonth);
      }
      const query = params.toString();
      return query ? `${base}?${query}` : base;
   };

   const handleNavigateMonth = (delta: number) => {
      const nextMonth = shiftMonth(month, delta);
      router.push(buildCalendarUrl(selectedTeam?.id, nextMonth));
   };

   const handleGoToday = () => {
      router.push(buildCalendarUrl(selectedTeam?.id, getCurrentMonthStr()));
   };

   const handleTeamChange = (nextTeamId: string) => {
      router.push(buildCalendarUrl(nextTeamId, month));
   };

   const openDayModal = (isoDate: string) => {
      setState({ selectedDayIso: isoDate });
      modalActions.openModal(CALENDAR_DAY_MODAL_ID);
   };

   const openTaskModal = (task: Types.CalendarTaskItem) => {
      setState({
         selectedTask: task,
         airDateDraft: task.air_date ?? '',
         taskAttachments: [],
         isLoadingAttachments: true,
      });
      modalActions.closeModal(CALENDAR_DAY_MODAL_ID);
      modalActions.openModal(CALENDAR_TASK_MODAL_ID);

      void useServicesTaskAttachmentList({ taskId: task.id }).then((res) => {
         setState({
            taskAttachments: res.error ? [] : res.data.attachments,
            isLoadingAttachments: false,
         });
      });
   };

   const handleSaveAirDate = () => {
      const target = state.selectedTask;
      if (!target || !selectedTeam) {
         return;
      }

      setState({ isSavingAirDate: true });

      startTransition(async () => {
         const response = await useServicesTaskSave({
            id: target.id,
            teamId: selectedTeam.id,
            stickyNoteId: target.sticky_note_id,
            assigneeId: target.assignee_id,
            title: target.title,
            description: target.description,
            startDate: target.start_date,
            deadline: target.deadline,
            airDate: state.airDateDraft || null,
            notes: target.notes,
         });

         setState({ isSavingAirDate: false });

         if (response.error) {
            const msg = response.message.startsWith('services.')
               ? translateRoot(response.message)
               : response.message;
            toast.error(msg);
            return;
         }

         setState({
            selectedTask: {
               ...target,
               air_date: response.data.task.air_date,
            },
         });
         toast.success(translate('toast.air_date_saved'));
         router.refresh();
      });
   };

   const formatColumnLabel = (col: Types.ColumnBadge | null): string => {
      if (!col) {
         return '—';
      }
      return getLocalizedLabel(col.label_i18n, locale);
   };

   const selectedDaySchedule = state.selectedDayIso
      ? (scheduleByDate.get(state.selectedDayIso) ?? { spans: [], airDates: [] })
      : { spans: [], airDates: [] };

   const weekdayKeys = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;

   return {
      state,
      param: {
         mode,
         locale,
         isPending,
         currentAccount,
         teams,
         selectedTeam,
         monthHeading,
         weeks,
         columns,
         brands,
         roster,
         scheduleByDate,
         agendaDays,
         summaryStats,
         selectedDaySchedule,
         weekdayKeys,
         todayIso,
         realtimeStatus,
      },
      func: {
         translate,
         translateRoot,
         setState,
         handleNavigateMonth,
         handleGoToday,
         handleTeamChange,
         openDayModal,
         openTaskModal,
         handleSaveAirDate,
         formatColumnLabel,
         refreshCalendar: () => router.refresh(),
      },
   };
}
