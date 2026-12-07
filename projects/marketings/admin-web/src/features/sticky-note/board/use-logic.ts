import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

import {
   getTeamChannelTopic,
   REALTIME_LIMITS,
} from '@admin-web/adapters/realtime/constants';
import { getLocalizedLabel } from '@admin-web/constants/marketing-workflow';
import { useDeepState } from '@admin-web/hooks/deep-state';
import { useRealtimeSync } from '@admin-web/hooks/realtime-sync';
import { useTranslate } from '@admin-web/locale';
import { useServicesStickyNoteCreateTask } from '@admin-web/services/sticky-note/create-task';
import { useServicesStickyNoteDelete } from '@admin-web/services/sticky-note/delete';
import { useServicesStickyNoteSave } from '@admin-web/services/sticky-note/save';
import { useServicesStickyNoteToggleCheck } from '@admin-web/services/sticky-note/toggle-check';
import { useServicesStickyNoteUpdateStatus } from '@admin-web/services/sticky-note/update-status';
import { useStoreModal } from '@admin-web/stores/modal';

import {
   addDaysIsoDate,
   DELETE_STICKY_NOTE_MODAL_ID,
   getTodayIsoDate,
   SAVE_STICKY_NOTE_MODAL_ID,
   SPAWN_TASK_MODAL_ID,
   spawnTaskSchema,
   stickyNoteSchema,
} from './constants';

import type { RealtimeEventName } from '@admin-web/adapters/realtime/type';
import type * as Types from './type';

const STICKY_NOTE_REALTIME_EVENTS: readonly RealtimeEventName[] = [
   'sticky_note_checked',
   'sticky_note_status_updated',
   'sticky_note_sync',
   'task_sync',
] as const;

export function useLogic(properties: Types.Properties) {
   const {
      currentAccount,
      teams,
      submissions,
      options,
      stickyNotes,
      teamRoster,
      teamInitialColumns,
      initialTeamId,
      initialSubmissionId,
   } = properties;

   const router = useRouter();
   const modalActions = useStoreModal((store) => store.actions);
   const [isPending, startTransition] = useTransition();

   const { translate, locale } = useTranslate({
      prefix: 'features.sticky_notes',
   });

   const { translate: translateRoot } = useTranslate({
      prefix: '',
   });

   const [state, setState] = useDeepState<Types.State>({
      layout: 'board',
      search: '',
      teamFilter: initialTeamId ?? '',
      submissionFilter: initialSubmissionId ?? '',
      formatFilter: '',
      statusFilter: '',
      checkedFilter: '',
      editingNote: null,
      spawningForNote: null,
      deletingNote: null,
      busyNoteId: null,
   });

   const activeFormats = useMemo(
      () => options.contentFormats.filter((opt) => opt.is_active),
      [options.contentFormats],
   );
   const activeStatuses = useMemo(
      () => options.stickyNoteStatuses.filter((opt) => opt.is_active),
      [options.stickyNoteStatuses],
   );

   const statusLookup = useMemo(
      () => new Map(options.stickyNoteStatuses.map((opt) => [opt.id, opt])),
      [options.stickyNoteStatuses],
   );

   const [overlay, setOverlay] = useState<Types.StickyNoteOverlayState>({
      baseRef: stickyNotes,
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

   const applyNotePatch = useCallback(
      (
         noteId: string,
         updater: (prev?: Types.StickyNoteLivePatch) => Types.StickyNoteLivePatch | null,
      ) => {
         setOverlay((current) => {
            const basePatches = current.baseRef === stickyNotes ? current.patches : {};
            const nextPatch = updater(basePatches[noteId]);
            const nextPatches = { ...basePatches };

            if (nextPatch === null) {
               delete nextPatches[noteId];
            } else {
               nextPatches[noteId] = nextPatch;
            }

            return {
               baseRef: stickyNotes,
               patches: nextPatches,
            };
         });
      },
      [stickyNotes],
   );

   const liveNotes = useMemo(() => {
      if (overlay.baseRef !== stickyNotes || Object.keys(overlay.patches).length === 0) {
         return stickyNotes;
      }

      return stickyNotes.map((note) => {
         const patch = overlay.patches[note.id];
         if (!patch) {
            return note;
         }

         const nextStatusId = patch.status_id !== undefined ? patch.status_id : note.status_id;
         return {
            ...note,
            is_checked: patch.is_checked !== undefined ? patch.is_checked : note.is_checked,
            status_id: nextStatusId,
            status:
               patch.status_id !== undefined
                  ? nextStatusId
                     ? (statusLookup.get(nextStatusId) ?? null)
                     : null
                  : note.status,
         };
      });
   }, [overlay, statusLookup, stickyNotes]);

   const realtimeTopics = useMemo(
      () => teams.map((team) => getTeamChannelTopic(team.id)),
      [teams],
   );

   const { status: realtimeStatus } = useRealtimeSync({
      topics: realtimeTopics,
      events: STICKY_NOTE_REALTIME_EVENTS,
      enabled: teams.length > 0,
      onReconnectSync: scheduleRefresh,
      onEvent: (incoming) => {
         if (incoming.event === 'sticky_note_checked') {
            applyNotePatch(incoming.payload.noteId, (prev) => ({
               ...prev,
               is_checked: incoming.payload.isChecked,
            }));
            return;
         }

         if (incoming.event === 'sticky_note_status_updated') {
            applyNotePatch(incoming.payload.noteId, (prev) => ({
               ...prev,
               status_id: incoming.payload.statusId,
            }));
            return;
         }

         if (incoming.event === 'sticky_note_sync' || incoming.event === 'task_sync') {
            scheduleRefresh();
         }
      },
   });

   const initialColumnMap = useMemo(
      () => new Map(teamInitialColumns.map((entry) => [entry.teamId, entry.column])),
      [teamInitialColumns],
   );

   const submissionMap = useMemo(
      () => new Map(submissions.map((sub) => [sub.id, sub])),
      [submissions],
   );

   const activeSubmissionFilterItem = state.submissionFilter
      ? (submissionMap.get(state.submissionFilter) ?? null)
      : null;

   const canCreateNote = currentAccount.isSuperAdmin
      ? teams.length > 0
      : submissions.length > 0;

   const noteForm = useForm<Types.StickyNoteFormValues>({
      resolver: zodResolver(stickyNoteSchema),
      mode: 'onChange',
      defaultValues: {
         submissionId: initialSubmissionId || submissions[0]?.id || '',
         teamId: teams[0]?.id || '',
         title: '',
         content: '',
         contentFormatId: activeFormats[0]?.id || '',
         contentDirectionRef: '',
         inputDate: getTodayIsoDate(),
         outputRequirement: '',
         deadline: '',
         statusId: activeStatuses[0]?.id || '',
         isChecked: false,
         airDate: '',
         notes: '',
      },
   });

   const watchedSubmissionId = useWatch({ control: noteForm.control, name: 'submissionId' });
   const selectedSubmissionInForm = watchedSubmissionId ? submissionMap.get(watchedSubmissionId) ?? null : null;

   const taskForm = useForm<Types.SpawnTaskFormValues>({
      resolver: zodResolver(spawnTaskSchema),
      mode: 'onChange',
      defaultValues: {
         assigneeId: '',
         reviewerId: '',
         priority: 'medium',
         taskType: 'task',
         estimatedHours: '',
         title: '',
         description: '',
         startDate: getTodayIsoDate(),
         deadline: addDaysIsoDate(getTodayIsoDate(), 7),
         airDate: '',
         notes: '',
      },
   });

   const filteredNotes = useMemo(() => {
      const keyword = state.search.trim().toLowerCase();

      return liveNotes.filter((note) => {
         if (state.teamFilter && note.team_id !== state.teamFilter) {
            return false;
         }
         if (state.submissionFilter && (note.submission_id ?? '') !== state.submissionFilter) {
            return false;
         }
         if (state.formatFilter && (note.content_format_id ?? '') !== state.formatFilter) {
            return false;
         }
         if (state.statusFilter && (note.status_id ?? '') !== state.statusFilter) {
            return false;
         }
         if (state.checkedFilter === 'checked' && !note.is_checked) {
            return false;
         }
         if (state.checkedFilter === 'unchecked' && note.is_checked) {
            return false;
         }
         if (keyword) {
            const haystack = [
               note.title,
               note.content ?? '',
               note.output_requirement ?? '',
               note.notes ?? '',
               note.submission?.event_name ?? '',
               note.team?.name ?? '',
            ]
               .join(' ')
               .toLowerCase();

            if (!haystack.includes(keyword)) {
               return false;
            }
         }
         return true;
      });
   }, [
      liveNotes,
      state.checkedFilter,
      state.formatFilter,
      state.search,
      state.statusFilter,
      state.submissionFilter,
      state.teamFilter,
   ]);

   const summaryStats = useMemo(() => {
      const checkedCount = liveNotes.filter((note) => note.is_checked).length;
      const spawnedTasksCount = liveNotes.reduce((sum, note) => sum + note.tasks.length, 0);
      const coveredSubmissions = new Set(
         liveNotes.map((note) => note.submission_id).filter((id): id is string => Boolean(id)),
      ).size;

      return {
         total: liveNotes.length,
         checkedCount,
         spawnedTasksCount,
         coveredSubmissions,
      };
   }, [liveNotes]);

   const spawnTeamRoster = useMemo(() => {
      const targetTeamId = state.spawningForNote?.team_id;
      if (!targetTeamId) {
         return [];
      }

      const unique = new Map<string, Types.TeamRosterMember['account']>();
      teamRoster
         .filter((entry) => entry.teamId === targetTeamId)
         .forEach((entry) => {
            unique.set(entry.account.id, entry.account);
         });

      return Array.from(unique.values()).sort((a, b) => {
         if (a.role === 'member' && b.role !== 'member') {
            return -1;
         }
         if (a.role !== 'member' && b.role === 'member') {
            return 1;
         }
         return a.full_name.localeCompare(b.full_name);
      });
   }, [state.spawningForNote?.team_id, teamRoster]);

   const spawnInitialColumn = state.spawningForNote
      ? (initialColumnMap.get(state.spawningForNote.team_id) ?? null)
      : null;

   const resolveErrorMessage = (rawMessage: string) => {
      if (rawMessage.startsWith('services.') || rawMessage.startsWith('features.')) {
         return translateRoot(rawMessage);
      }
      return rawMessage;
   };

   const formatOptionLabel = (option: Types.OptionLite | null): string => {
      if (!option) {
         return translate('common.unassigned');
      }
      return getLocalizedLabel(option.label_i18n, locale);
   };

   const openCreateModal = () => {
      const defaultSubmission =
         (state.submissionFilter ? submissionMap.get(state.submissionFilter) : null) ??
         submissions.find((sub) => !state.teamFilter || sub.team_id === state.teamFilter) ??
         null;

      setState({ editingNote: null });
      noteForm.reset({
         submissionId: defaultSubmission?.id ?? '',
         teamId: defaultSubmission?.team_id ?? state.teamFilter ?? teams[0]?.id ?? '',
         title: '',
         content: '',
         contentFormatId: activeFormats[0]?.id ?? '',
         contentDirectionRef: '',
         inputDate: getTodayIsoDate(),
         outputRequirement: '',
         deadline: defaultSubmission?.event_date ?? '',
         statusId: activeStatuses[0]?.id ?? '',
         isChecked: false,
         airDate: defaultSubmission?.event_date ?? '',
         notes: '',
      });
      modalActions.openModal(SAVE_STICKY_NOTE_MODAL_ID);
   };

   const openEditModal = (note: Types.StickyNoteItem) => {
      setState({ editingNote: note });
      noteForm.reset({
         submissionId: note.submission_id ?? '',
         teamId: note.team_id,
         title: note.title,
         content: note.content ?? '',
         contentFormatId: note.content_format_id ?? '',
         contentDirectionRef: note.content_direction_ref ?? '',
         inputDate: note.input_date ?? '',
         outputRequirement: note.output_requirement ?? '',
         deadline: note.deadline ?? '',
         statusId: note.status_id ?? '',
         isChecked: note.is_checked,
         airDate: note.air_date ?? '',
         notes: note.notes ?? '',
      });
      modalActions.openModal(SAVE_STICKY_NOTE_MODAL_ID);
   };

   const openSpawnTaskModal = (note: Types.StickyNoteItem) => {
      const today = getTodayIsoDate();
      const defaultDeadline =
         note.deadline && note.deadline >= today ? note.deadline : addDaysIsoDate(today, 7);

      const candidates = teamRoster
         .filter((entry) => entry.teamId === note.team_id)
         .map((entry) => entry.account);
      const preferredAssignee =
         candidates.find((acc) => acc.role === 'member') ?? candidates[0] ?? currentAccount.account;

      const combinedDescription = [
         note.content?.trim() ?? '',
         note.output_requirement?.trim()
            ? `${translate('fields.output_requirement')}: ${note.output_requirement.trim()}`
            : '',
         note.content_direction_ref?.trim()
            ? `${translate('fields.direction_ref')}: ${note.content_direction_ref.trim()}`
            : '',
      ]
         .filter(Boolean)
         .join('\n\n');

      setState({ spawningForNote: note });
      taskForm.reset({
         assigneeId: preferredAssignee.id,
         reviewerId: '',
         priority: 'medium',
         taskType: 'task',
         estimatedHours: '',
         title: note.title,
         description: combinedDescription,
         startDate: today,
         deadline: defaultDeadline,
         airDate: note.air_date ?? '',
         notes: note.notes ?? '',
      });
      modalActions.openModal(SPAWN_TASK_MODAL_ID);
   };

   const openDeleteModal = (note: Types.StickyNoteItem) => {
      setState({ deletingNote: note });
      modalActions.openModal(DELETE_STICKY_NOTE_MODAL_ID);
   };

   const handleSaveNote = noteForm.handleSubmit((values) => {
      const linkedSub = values.submissionId ? submissionMap.get(values.submissionId) ?? null : null;

      if (!currentAccount.isSuperAdmin && !linkedSub) {
         toast.error(translateRoot('services.sticky_note.submission_required_for_leader'));
         return;
      }

      const resolvedTeamId = linkedSub ? linkedSub.team_id : values.teamId;
      if (!resolvedTeamId) {
         toast.error(translateRoot('services.sticky_note.team_required'));
         return;
      }

      startTransition(async () => {
         const response = await useServicesStickyNoteSave({
            id: state.editingNote?.id,
            submissionId: linkedSub ? linkedSub.id : null,
            teamId: resolvedTeamId,
            title: values.title,
            content: values.content,
            contentFormatId: values.contentFormatId || null,
            contentDirectionRef: values.contentDirectionRef,
            inputDate: values.inputDate || null,
            outputRequirement: values.outputRequirement,
            deadline: values.deadline || null,
            statusId: values.statusId || null,
            isChecked: values.isChecked,
            airDate: values.airDate || null,
            notes: values.notes,
         });

         if (response.error) {
            toast.error(resolveErrorMessage(response.message));
            return;
         }

         toast.success(state.editingNote ? translate('toast.updated') : translate('toast.created'));
         modalActions.closeModal(SAVE_STICKY_NOTE_MODAL_ID);
         router.refresh();
      });
   });

   const handleToggleCheck = (note: Types.StickyNoteItem) => {
      const nextChecked = !note.is_checked;
      setState({ busyNoteId: note.id });
      applyNotePatch(note.id, (prev) => ({
         ...prev,
         is_checked: nextChecked,
      }));

      startTransition(async () => {
         const response = await useServicesStickyNoteToggleCheck({
            id: note.id,
            isChecked: nextChecked,
         });

         setState({ busyNoteId: null });

         if (response.error) {
            applyNotePatch(note.id, (prev) => ({
               ...prev,
               is_checked: note.is_checked,
            }));
            toast.error(resolveErrorMessage(response.message));
            return;
         }

         toast.success(nextChecked ? translate('toast.checked') : translate('toast.unchecked'));
         router.refresh();
      });
   };

   const handleQuickStatusChange = (note: Types.StickyNoteItem, nextStatusId: string) => {
      setState({ busyNoteId: note.id });
      applyNotePatch(note.id, (prev) => ({
         ...prev,
         status_id: nextStatusId || null,
      }));

      startTransition(async () => {
         const response = await useServicesStickyNoteUpdateStatus({
            id: note.id,
            statusId: nextStatusId || null,
         });

         setState({ busyNoteId: null });

         if (response.error) {
            applyNotePatch(note.id, (prev) => ({
               ...prev,
               status_id: note.status_id,
            }));
            toast.error(resolveErrorMessage(response.message));
            return;
         }

         toast.success(translate('toast.status_updated'));
         router.refresh();
      });
   };

   const handleSpawnTask = taskForm.handleSubmit((values) => {
      const targetNote = state.spawningForNote;
      if (!targetNote) {
         return;
      }

      startTransition(async () => {
         const parsedHours = values.estimatedHours.trim() ? Number(values.estimatedHours.trim()) : null;
         const response = await useServicesStickyNoteCreateTask({
            stickyNoteId: targetNote.id,
            assigneeId: values.assigneeId,
            reviewerId: values.reviewerId || null,
            priority: values.priority,
            taskType: values.taskType,
            estimatedHours: parsedHours !== null && !Number.isNaN(parsedHours) ? parsedHours : null,
            title: values.title,
            description: values.description,
            startDate: values.startDate,
            deadline: values.deadline,
            airDate: values.airDate || null,
            notes: values.notes,
         });

         if (response.error) {
            toast.error(resolveErrorMessage(response.message));
            return;
         }

         toast.success(translate('toast.task_created'));
         modalActions.closeModal(SPAWN_TASK_MODAL_ID);
         router.refresh();
      });
   });

   const handleConfirmDelete = () => {
      const target = state.deletingNote;
      if (!target) {
         return;
      }

      startTransition(async () => {
         const response = await useServicesStickyNoteDelete({ id: target.id });

         if (response.error) {
            toast.error(resolveErrorMessage(response.message));
            return;
         }

         toast.success(translate('toast.deleted'));
         modalActions.closeModal(DELETE_STICKY_NOTE_MODAL_ID);
         setState({ deletingNote: null });
         router.refresh();
      });
   };

   const fieldError = (key?: string): string | undefined => {
      if (!key) {
         return undefined;
      }
      return key.startsWith('features.') || key.startsWith('services.') ? translateRoot(key) : key;
   };

   return {
      state,
      param: {
         locale,
         isPending,
         isSuperAdmin: currentAccount.isSuperAdmin,
         teams,
         submissions,
         activeFormats,
         activeStatuses,
         allFormats: options.contentFormats,
         allStatuses: options.stickyNoteStatuses,
         filteredNotes,
         summaryStats,
         activeSubmissionFilterItem,
         selectedSubmissionInForm,
         spawnTeamRoster,
         spawnInitialColumn,
         canCreateNote,
         realtimeStatus,
         noteErrors: noteForm.formState.errors,
         taskErrors: taskForm.formState.errors,
      },
      func: {
         translate,
         translateRoot,
         setState,
         registerNote: noteForm.register,
         registerTask: taskForm.register,
         formatOptionLabel,
         openCreateModal,
         openEditModal,
         openSpawnTaskModal,
         openDeleteModal,
         handleSaveNote,
         handleToggleCheck,
         handleQuickStatusChange,
         handleSpawnTask,
         handleConfirmDelete,
         fieldError,
      },
   };
}
