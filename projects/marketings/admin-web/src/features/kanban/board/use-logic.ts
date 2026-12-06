import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import {
   getMemberChannelTopic,
   getTeamChannelTopic,
   REALTIME_LIMITS,
} from '@admin-web/adapters/realtime/constants';
import { getLocalizedLabel, TASK_PRIORITIES, TASK_TYPES } from '@admin-web/constants/marketing-workflow';
import { useDeepState } from '@admin-web/hooks/deep-state';
import { useRealtimeSync } from '@admin-web/hooks/realtime-sync';
import { useTranslate } from '@admin-web/locale';
import { ROUTE } from '@admin-web/routes/constants';
import { useServicesTaskAttachmentList } from '@admin-web/services/task-attachment/list';
import { useServicesTaskCommentCreate } from '@admin-web/services/task-comment/create';
import { useServicesTaskCommentDelete } from '@admin-web/services/task-comment/delete';
import { useServicesTaskCommentList } from '@admin-web/services/task-comment/list';
import { useServicesTaskDelete } from '@admin-web/services/task/delete';
import { useServicesTaskSave } from '@admin-web/services/task/save';
import { useServicesTaskTransition } from '@admin-web/services/task/transition';
import { useStoreModal } from '@admin-web/stores/modal';

import {
   addDaysIsoDate,
   evaluateTransition,
   getTodayIsoDate,
   parseLabelsText,
   TASK_DELETE_MODAL_ID,
   TASK_DETAIL_MODAL_ID,
   TASK_SAVE_MODAL_ID,
   TASK_TRANSITION_MODAL_ID,
   taskSaveSchema,
} from './constants';

import type { RealtimeEventName } from '@admin-web/adapters/realtime/type';
import type * as Types from './type';

const KANBAN_REALTIME_EVENTS: readonly RealtimeEventName[] = [
   'task_moved',
   'task_air_date_updated',
   'task_attachment_changed',
   'task_comment_changed',
   'task_checklist_updated',
   'task_sync',
   'workflow_sync',
] as const;

export function useLogic(properties: Types.Properties) {
   const { mode, currentAccount, teams, selectedTeam, columns, transitions, tasks, roster, stickyNotes } =
      properties;

   const router = useRouter();
   const modalActions = useStoreModal((store) => store.actions);
   const [isPending, startTransition] = useTransition();

   const { translate, locale } = useTranslate({
      prefix: 'features.kanban',
   });

   const { translate: translateRoot } = useTranslate({
      prefix: '',
   });

   const [state, setState] = useDeepState<Types.State>({
      search: '',
      assigneeFilter: '',
      priorityFilter: '',
      typeFilter: '',
      draggingTaskId: null,
      dragOverColumnId: null,
      movingTaskId: null,
      pendingTransition: null,
      transitionNotes: '',
      transitionAirDate: '',
      transitionReviewerId: '',
      transitionChecklist: [],
      transitionNewCheckItem: '',
      transitionAttachments: [],
      isLoadingTransitionAttachments: false,
      detailTask: null,
      detailAttachments: [],
      isLoadingDetailAttachments: false,
      detailComments: [],
      isLoadingDetailComments: false,
      detailNewComment: '',
      isPostingComment: false,
      deletingCommentId: null,
      detailNewCheckItem: '',
      isSavingChecklist: false,
      detailNotesDraft: '',
      isSavingDetailNotes: false,
      editingTask: null,
      deletingTask: null,
   });

   const canManageTasks = currentAccount.isSuperAdmin || currentAccount.permissions.canManageTeamTasks;
   const canConfigureWorkflow = currentAccount.isSuperAdmin || currentAccount.permissions.canManageWorkflow;
   const hasNoActiveTransitions = useMemo(
      () => columns.length > 0 && transitions.filter((rule) => rule.is_active).length === 0,
      [columns.length, transitions],
   );
   const columnMap = useMemo(() => new Map(columns.map((col) => [col.columnId, col])), [columns]);

   const [overlay, setOverlay] = useState<Types.TaskOverlayState>({
      baseRef: tasks,
      patches: {},
   });

   const refreshTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
   const detailTaskIdRef = useRef<string | null>(null);

   useEffect(() => {
      detailTaskIdRef.current = state.detailTask?.id ?? null;
   }, [state.detailTask?.id]);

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
      (taskId: string, updater: (prev?: Types.TaskLivePatch) => Types.TaskLivePatch | null) => {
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

         return {
            ...task,
            column_id: patch.column_id ?? task.column_id,
            position: patch.position ?? task.position,
            submitted_at: patch.submitted_at !== undefined ? patch.submitted_at : task.submitted_at,
            air_date: patch.air_date !== undefined ? patch.air_date : task.air_date,
            checklist: patch.checklist !== undefined ? patch.checklist : task.checklist,
            attachmentCount: Math.max(0, task.attachmentCount + (patch.attachmentDelta ?? 0)),
            commentCount: Math.max(0, task.commentCount + (patch.commentDelta ?? 0)),
         };
      });
   }, [overlay, tasks]);

   const activeDetailTask = useMemo(() => {
      if (!state.detailTask) {
         return null;
      }
      return liveTasks.find((item) => item.id === state.detailTask?.id) ?? state.detailTask;
   }, [liveTasks, state.detailTask]);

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
      events: KANBAN_REALTIME_EVENTS,
      enabled: Boolean(selectedTeam && columns.length > 0),
      onReconnectSync: scheduleRefresh,
      onEvent: (incoming) => {
         if (selectedTeam && incoming.payload.teamId !== selectedTeam.id) {
            return;
         }

         if (incoming.event === 'task_moved') {
            const existsLocally = tasks.some((t) => t.id === incoming.payload.taskId);
            if (!existsLocally) {
               scheduleRefresh();
               return;
            }
            applyTaskPatch(incoming.payload.taskId, (prev) => ({
               ...prev,
               column_id: incoming.payload.columnId,
               position: incoming.payload.position,
               submitted_at: incoming.payload.submittedAt,
            }));
            return;
         }

         if (incoming.event === 'task_air_date_updated') {
            applyTaskPatch(incoming.payload.taskId, (prev) => ({
               ...prev,
               air_date: incoming.payload.airDate,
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

         if (incoming.event === 'task_comment_changed') {
            applyTaskPatch(incoming.payload.taskId, (prev) => ({
               ...prev,
               commentDelta: (prev?.commentDelta ?? 0) + incoming.payload.delta,
            }));
            if (detailTaskIdRef.current === incoming.payload.taskId) {
               void useServicesTaskCommentList({ taskId: incoming.payload.taskId }).then((res) => {
                  if (!res.error) {
                     setState({ detailComments: res.data.comments });
                  }
               });
            }
            return;
         }

         if (incoming.event === 'task_checklist_updated') {
            applyTaskPatch(incoming.payload.taskId, (prev) => ({
               ...prev,
               checklist: incoming.payload.checklist,
            }));
            return;
         }

         if (incoming.event === 'task_sync' || incoming.event === 'workflow_sync') {
            scheduleRefresh();
         }
      },
   });

   const form = useForm<Types.TaskFormValues>({
      resolver: zodResolver(taskSaveSchema),
      mode: 'onChange',
      defaultValues: {
         stickyNoteId: stickyNotes[0]?.id ?? '',
         assigneeId: roster[0]?.id ?? currentAccount.account.id,
         reviewerId: '',
         priority: 'medium',
         taskType: 'task',
         estimatedHours: '',
         labelsText: '',
         title: '',
         description: '',
         startDate: getTodayIsoDate(),
         deadline: addDaysIsoDate(getTodayIsoDate(), 7),
         airDate: '',
         notes: '',
      },
   });

   const filteredTasks = useMemo(() => {
      const keyword = state.search.trim().toLowerCase();

      return liveTasks.filter((task) => {
         if (state.assigneeFilter && task.assignee_id !== state.assigneeFilter) {
            return false;
         }
         if (state.priorityFilter && task.priority !== state.priorityFilter) {
            return false;
         }
         if (state.typeFilter && task.task_type !== state.typeFilter) {
            return false;
         }
         if (keyword) {
            const haystack = [
               task.task_key,
               task.title,
               task.description ?? '',
               task.notes ?? '',
               task.assignee?.full_name ?? '',
               task.reviewer?.full_name ?? '',
               task.stickyNote?.title ?? '',
               ...(task.labels ?? []),
            ]
               .join(' ')
               .toLowerCase();

            if (!haystack.includes(keyword)) {
               return false;
            }
         }
         return true;
      });
   }, [liveTasks, state.assigneeFilter, state.priorityFilter, state.search, state.typeFilter]);

   const tasksByColumn = useMemo(() => {
      const map = new Map<string, Types.TaskCardItem[]>();
      columns.forEach((col) => {
         map.set(col.columnId, []);
      });
      filteredTasks.forEach((task) => {
         const bucket = map.get(task.column_id);
         if (bucket) {
            bucket.push(task);
         }
      });
      return map;
   }, [columns, filteredTasks]);

   const draggingTask = useMemo(
      () => (state.draggingTaskId ? (liveTasks.find((t) => t.id === state.draggingTaskId) ?? null) : null),
      [liveTasks, state.draggingTaskId],
   );

   const resolveErrorMessage = (rawMessage: string) => {
      if (rawMessage.startsWith('services.') || rawMessage.startsWith('features.')) {
         return translateRoot(rawMessage);
      }
      return rawMessage;
   };

   const formatColLabel = (col: Types.BoardColumn | null | undefined): string => {
      if (!col) {
         return '—';
      }
      return getLocalizedLabel(col.label_i18n, locale);
   };

   const handleTeamChange = (nextTeamId: string) => {
      const baseRoute = mode === 'leader' ? ROUTE.LEADER.KANBAN : ROUTE.MEMBER.KANBAN;
      router.push(`${baseRoute}?teamId=${nextTeamId}`);
   };

   const getColumnDropState = (
      targetColumnId: string,
   ): 'idle' | 'allowed' | 'allowedOver' | 'blocked' | 'same' => {
      if (!draggingTask) {
         return 'idle';
      }

      if (draggingTask.column_id === targetColumnId) {
         return 'same';
      }

      const evaluation = evaluateTransition({
         fromColumnId: draggingTask.column_id,
         toColumnId: targetColumnId,
         roleCode: currentAccount.roleCode,
         transitions,
      });

      if (!evaluation.allowed) {
         return 'blocked';
      }

      return state.dragOverColumnId === targetColumnId ? 'allowedOver' : 'allowed';
   };

   const executeDirectMove = (task: Types.TaskCardItem, toColumn: Types.BoardColumn) => {
      setState({ movingTaskId: task.id });
      applyTaskPatch(task.id, (prev) => ({
         ...prev,
         column_id: toColumn.columnId,
      }));

      startTransition(async () => {
         const response = await useServicesTaskTransition({
            taskId: task.id,
            toColumnId: toColumn.columnId,
         });

         setState({ movingTaskId: null });

         if (response.error) {
            applyTaskPatch(task.id, () => null);
            toast.error(resolveErrorMessage(response.message));
            return;
         }

         applyTaskPatch(task.id, (prev) => ({
            ...prev,
            column_id: response.data.task.column_id,
            position: response.data.task.position,
            submitted_at: response.data.task.submitted_at,
         }));
         toast.success(
            translate('toast.moved', {
               column: formatColLabel(toColumn),
            }),
         );
         modalActions.closeModal(TASK_DETAIL_MODAL_ID);
         router.refresh();
      });
   };

   const initiateMove = (task: Types.TaskCardItem, toColumnId: string) => {
      const fromColumn = columnMap.get(task.column_id);
      const toColumn = columnMap.get(toColumnId);

      if (!fromColumn || !toColumn || fromColumn.columnId === toColumn.columnId) {
         return;
      }

      const evaluation = evaluateTransition({
         fromColumnId: fromColumn.columnId,
         toColumnId: toColumn.columnId,
         roleCode: currentAccount.roleCode,
         transitions,
      });

      if (!evaluation.allowed) {
         toast.error(translateRoot('services.workflow.transition_not_allowed'));
         return;
      }

      if (evaluation.requiredFields.length === 0) {
         executeDirectMove(task, toColumn);
         return;
      }

      const needsAttachments = evaluation.requiredFields.includes('attachment');

      setState({
         pendingTransition: {
            task,
            fromColumn,
            toColumn,
            rule: evaluation.rule,
            requiredFields: evaluation.requiredFields,
         },
         transitionNotes: task.notes ?? '',
         transitionAirDate: task.air_date ?? '',
         transitionReviewerId: task.reviewer_id ?? '',
         transitionChecklist: Array.isArray(task.checklist) ? [...task.checklist] : [],
         transitionNewCheckItem: '',
         transitionAttachments: [],
         isLoadingTransitionAttachments: needsAttachments,
      });

      modalActions.closeModal(TASK_DETAIL_MODAL_ID);
      modalActions.openModal(TASK_TRANSITION_MODAL_ID);

      if (needsAttachments) {
         void useServicesTaskAttachmentList({ taskId: task.id }).then((res) => {
            setState({
               transitionAttachments: res.error ? [] : res.data.attachments,
               isLoadingTransitionAttachments: false,
            });
         });
      }
   };

   const isTransitionRequirementMet = (field: Types.TransitionRequiredField): boolean => {
      if (field === 'attachment') {
         return state.transitionAttachments.length > 0;
      }
      if (field === 'notes') {
         return state.transitionNotes.trim().length > 0;
      }
      if (field === 'air_date') {
         return /^\d{4}-\d{2}-\d{2}$/.test(state.transitionAirDate.trim());
      }
      if (field === 'checklist_complete') {
         return (
            state.transitionChecklist.length > 0 && state.transitionChecklist.every((item) => item.done)
         );
      }
      if (field === 'reviewer') {
         return state.transitionReviewerId.trim().length > 0;
      }
      return true;
   };

   const canSubmitTransitionModal = useMemo(() => {
      const pending = state.pendingTransition;
      if (!pending) {
         return false;
      }
      if (currentAccount.isSuperAdmin) {
         return true;
      }
      return pending.requiredFields.every((field) => {
         if (field === 'attachment') {
            return state.transitionAttachments.length > 0;
         }
         if (field === 'notes') {
            return state.transitionNotes.trim().length > 0;
         }
         if (field === 'air_date') {
            return /^\d{4}-\d{2}-\d{2}$/.test(state.transitionAirDate.trim());
         }
         if (field === 'checklist_complete') {
            return (
               state.transitionChecklist.length > 0 &&
               state.transitionChecklist.every((item) => item.done)
            );
         }
         if (field === 'reviewer') {
            return state.transitionReviewerId.trim().length > 0;
         }
         return true;
      });
   }, [
      currentAccount.isSuperAdmin,
      state.pendingTransition,
      state.transitionAirDate,
      state.transitionAttachments.length,
      state.transitionChecklist,
      state.transitionNotes,
      state.transitionReviewerId,
   ]);

   const handleToggleTransitionCheck = (itemId: string) => {
      setState({
         transitionChecklist: state.transitionChecklist.map((item) =>
            item.id === itemId ? { ...item, done: !item.done } : item,
         ),
      });
   };

   const handleAddTransitionCheck = () => {
      const text = state.transitionNewCheckItem.trim();
      if (!text) {
         return;
      }
      setState({
         transitionChecklist: [
            ...state.transitionChecklist,
            { id: crypto.randomUUID(), text, done: false },
         ],
         transitionNewCheckItem: '',
      });
   };

   const handleConfirmGatedTransition = () => {
      const pending = state.pendingTransition;
      if (!pending) {
         return;
      }

      if (!canSubmitTransitionModal) {
         toast.error(translate('transition_modal.complete_required_fields'));
         return;
      }

      setState({ movingTaskId: pending.task.id });

      startTransition(async () => {
         const response = await useServicesTaskTransition({
            taskId: pending.task.id,
            toColumnId: pending.toColumn.columnId,
            notes: pending.requiredFields.includes('notes') ? state.transitionNotes : undefined,
            airDate: pending.requiredFields.includes('air_date') ? state.transitionAirDate : undefined,
            reviewerId: pending.requiredFields.includes('reviewer')
               ? state.transitionReviewerId || null
               : undefined,
            checklist: pending.requiredFields.includes('checklist_complete')
               ? state.transitionChecklist
               : undefined,
         });

         setState({ movingTaskId: null });

         if (response.error) {
            toast.error(resolveErrorMessage(response.message));
            return;
         }

         applyTaskPatch(pending.task.id, (prev) => ({
            ...prev,
            column_id: response.data.task.column_id,
            position: response.data.task.position,
            submitted_at: response.data.task.submitted_at,
            air_date: response.data.task.air_date,
            checklist: response.data.task.checklist,
         }));

         toast.success(
            translate('toast.moved', {
               column: formatColLabel(pending.toColumn),
            }),
         );
         modalActions.closeModal(TASK_TRANSITION_MODAL_ID);
         setState({ pendingTransition: null });
         router.refresh();
      });
   };

   const handleDragStart = (event: React.DragEvent<HTMLDivElement>, task: Types.TaskCardItem) => {
      event.dataTransfer.setData('text/plain', task.id);
      event.dataTransfer.effectAllowed = 'move';
      setState({ draggingTaskId: task.id });
   };

   const handleDragEnd = () => {
      setState({ draggingTaskId: null, dragOverColumnId: null });
   };

   const handleColumnDragOver = (event: React.DragEvent<HTMLElement>, columnId: string) => {
      event.preventDefault();
      if (state.dragOverColumnId !== columnId) {
         setState({ dragOverColumnId: columnId });
      }
   };

   const handleColumnDrop = (event: React.DragEvent<HTMLElement>, columnId: string) => {
      event.preventDefault();
      const droppedId = event.dataTransfer.getData('text/plain') || state.draggingTaskId;
      setState({ draggingTaskId: null, dragOverColumnId: null });

      if (!droppedId) {
         return;
      }

      const task = liveTasks.find((item) => item.id === droppedId);
      if (!task || task.column_id === columnId) {
         return;
      }

      initiateMove(task, columnId);
   };

   const openDetailModal = (task: Types.TaskCardItem) => {
      setState({
         detailTask: task,
         detailNotesDraft: task.notes ?? '',
         detailNewCheckItem: '',
         detailNewComment: '',
         detailAttachments: [],
         isLoadingDetailAttachments: true,
         detailComments: [],
         isLoadingDetailComments: true,
      });
      modalActions.openModal(TASK_DETAIL_MODAL_ID);

      void Promise.all([
         useServicesTaskAttachmentList({ taskId: task.id }),
         useServicesTaskCommentList({ taskId: task.id }),
      ]).then(([attachRes, commentRes]) => {
         setState({
            detailAttachments: attachRes.error ? [] : attachRes.data.attachments,
            isLoadingDetailAttachments: false,
            detailComments: commentRes.error ? [] : commentRes.data.comments,
            isLoadingDetailComments: false,
         });
      });
   };

   const persistDetailChecklist = (nextChecklist: Types.TaskChecklistItem[]) => {
      const target = activeDetailTask;
      if (!target || !selectedTeam) {
         return;
      }

      const previousChecklist = target.checklist;
      setState({ isSavingChecklist: true });
      applyTaskPatch(target.id, (prev) => ({
         ...prev,
         checklist: nextChecklist,
      }));

      startTransition(async () => {
         const response = await useServicesTaskSave({
            id: target.id,
            teamId: selectedTeam.id,
            checklist: nextChecklist,
         });

         setState({ isSavingChecklist: false });

         if (response.error) {
            applyTaskPatch(target.id, (prev) => ({
               ...prev,
               checklist: previousChecklist,
            }));
            toast.error(resolveErrorMessage(response.message));
            return;
         }

         applyTaskPatch(target.id, (prev) => ({
            ...prev,
            checklist: response.data.task.checklist,
         }));
      });
   };

   const handleAddDetailCheckItem = () => {
      const target = activeDetailTask;
      const text = state.detailNewCheckItem.trim();
      if (!target || !text) {
         return;
      }
      const next = [...(target.checklist ?? []), { id: crypto.randomUUID(), text, done: false }];
      setState({ detailNewCheckItem: '' });
      persistDetailChecklist(next);
   };

   const handleToggleDetailCheckItem = (itemId: string) => {
      const target = activeDetailTask;
      if (!target) {
         return;
      }
      const next = (target.checklist ?? []).map((item) =>
         item.id === itemId ? { ...item, done: !item.done } : item,
      );
      persistDetailChecklist(next);
   };

   const handleRemoveDetailCheckItem = (itemId: string) => {
      const target = activeDetailTask;
      if (!target) {
         return;
      }
      const next = (target.checklist ?? []).filter((item) => item.id !== itemId);
      persistDetailChecklist(next);
   };

   const handlePostComment = () => {
      const target = activeDetailTask;
      const body = state.detailNewComment.trim();
      if (!target || !body || state.isPostingComment) {
         return;
      }

      setState({ isPostingComment: true });

      startTransition(async () => {
         const response = await useServicesTaskCommentCreate({
            taskId: target.id,
            body,
         });

         setState({ isPostingComment: false });

         if (response.error) {
            toast.error(resolveErrorMessage(response.message));
            return;
         }

         setState({
            detailNewComment: '',
            detailComments: [...state.detailComments, response.data.comment],
         });
         applyTaskPatch(target.id, (prev) => ({
            ...prev,
            commentDelta: (prev?.commentDelta ?? 0) + 1,
         }));
         toast.success(translate('toast.comment_posted'));
      });
   };

   const handleDeleteComment = (commentId: string) => {
      const target = activeDetailTask;
      if (!target || state.deletingCommentId) {
         return;
      }

      setState({ deletingCommentId: commentId });

      startTransition(async () => {
         const response = await useServicesTaskCommentDelete({ commentId });
         setState({ deletingCommentId: null });

         if (response.error) {
            toast.error(resolveErrorMessage(response.message));
            return;
         }

         setState({
            detailComments: state.detailComments.filter((item) => item.id !== commentId),
         });
         applyTaskPatch(target.id, (prev) => ({
            ...prev,
            commentDelta: (prev?.commentDelta ?? 0) - 1,
         }));
         toast.success(translate('toast.comment_deleted'));
      });
   };

   const handleSaveDetailNotes = () => {
      const target = activeDetailTask;
      if (!target || !selectedTeam) {
         return;
      }

      setState({ isSavingDetailNotes: true });

      startTransition(async () => {
         const response = await useServicesTaskSave({
            id: target.id,
            teamId: selectedTeam.id,
            notes: state.detailNotesDraft,
         });

         setState({ isSavingDetailNotes: false });

         if (response.error) {
            toast.error(resolveErrorMessage(response.message));
            return;
         }

         setState({
            detailTask: {
               ...target,
               notes: response.data.task.notes,
            },
         });
         toast.success(translate('toast.notes_saved'));
         router.refresh();
      });
   };

   const openCreateModal = () => {
      const preferredAssignee =
         roster.find((acc) => acc.role === 'member') ?? roster[0] ?? currentAccount.account;
      const defaultNote = stickyNotes[0] ?? null;
      const today = getTodayIsoDate();

      setState({ editingTask: null });
      form.reset({
         stickyNoteId: defaultNote?.id ?? '',
         assigneeId: preferredAssignee.id,
         reviewerId: '',
         priority: 'medium',
         taskType: 'task',
         estimatedHours: '',
         labelsText: '',
         title: '',
         description: '',
         startDate: today,
         deadline:
            defaultNote?.deadline && defaultNote.deadline >= today
               ? defaultNote.deadline
               : addDaysIsoDate(today, 7),
         airDate: defaultNote?.air_date ?? '',
         notes: '',
      });
      modalActions.openModal(TASK_SAVE_MODAL_ID);
   };

   const openEditModal = (task: Types.TaskCardItem) => {
      setState({ editingTask: task });
      form.reset({
         stickyNoteId: task.sticky_note_id ?? '',
         assigneeId: task.assignee_id,
         reviewerId: task.reviewer_id ?? '',
         priority: task.priority ?? 'medium',
         taskType: task.task_type ?? 'task',
         estimatedHours:
            typeof task.estimated_hours === 'number' ? String(task.estimated_hours) : '',
         labelsText: (task.labels ?? []).join(', '),
         title: task.title,
         description: task.description ?? '',
         startDate: task.start_date,
         deadline: task.deadline,
         airDate: task.air_date ?? '',
         notes: task.notes ?? '',
      });
      modalActions.closeModal(TASK_DETAIL_MODAL_ID);
      modalActions.openModal(TASK_SAVE_MODAL_ID);
   };

   const openDeleteModal = (task: Types.TaskCardItem) => {
      setState({ deletingTask: task });
      modalActions.closeModal(TASK_DETAIL_MODAL_ID);
      modalActions.openModal(TASK_DELETE_MODAL_ID);
   };

   const handleSaveTask = form.handleSubmit((values) => {
      if (!selectedTeam) {
         return;
      }

      if (!currentAccount.isSuperAdmin && !values.stickyNoteId) {
         toast.error(translateRoot('services.task.sticky_note_required_for_leader'));
         return;
      }

      const parsedHours = values.estimatedHours.trim() ? Number(values.estimatedHours.trim()) : null;

      startTransition(async () => {
         const response = await useServicesTaskSave({
            id: state.editingTask?.id,
            teamId: selectedTeam.id,
            stickyNoteId: values.stickyNoteId || null,
            assigneeId: values.assigneeId,
            reviewerId: values.reviewerId || null,
            priority: values.priority,
            taskType: values.taskType,
            estimatedHours: parsedHours !== null && Number.isFinite(parsedHours) ? parsedHours : null,
            labels: parseLabelsText(values.labelsText),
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

         toast.success(state.editingTask ? translate('toast.updated') : translate('toast.created'));
         modalActions.closeModal(TASK_SAVE_MODAL_ID);
         router.refresh();
      });
   });

   const handleConfirmDelete = () => {
      const target = state.deletingTask;
      if (!target) {
         return;
      }

      startTransition(async () => {
         const response = await useServicesTaskDelete({ id: target.id });

         if (response.error) {
            toast.error(resolveErrorMessage(response.message));
            return;
         }

         toast.success(translate('toast.deleted'));
         modalActions.closeModal(TASK_DELETE_MODAL_ID);
         setState({ deletingTask: null });
         router.refresh();
      });
   };

   const canDeleteComment = (comment: Types.TaskCommentItem): boolean => {
      return canManageTasks || comment.author_id === currentAccount.account.id;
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
         mode,
         locale,
         isPending,
         currentAccount,
         teams,
         selectedTeam,
         columns,
         tasksByColumn,
         roster,
         stickyNotes,
         canManageTasks,
         canConfigureWorkflow,
         hasNoActiveTransitions,
         isSuperAdmin: currentAccount.isSuperAdmin,
         canSubmitTransitionModal,
         columnMap,
         activeDetailTask,
         realtimeStatus,
         priorities: TASK_PRIORITIES,
         taskTypes: TASK_TYPES,
         errors: form.formState.errors,
      },
      func: {
         translate,
         translateRoot,
         setState,
         register: form.register,
         formatColLabel,
         handleTeamChange,
         getColumnDropState,
         initiateMove,
         isTransitionRequirementMet,
         handleToggleTransitionCheck,
         handleAddTransitionCheck,
         handleConfirmGatedTransition,
         handleDragStart,
         handleDragEnd,
         handleColumnDragOver,
         handleColumnDrop,
         openDetailModal,
         handleAddDetailCheckItem,
         handleToggleDetailCheckItem,
         handleRemoveDetailCheckItem,
         handlePostComment,
         handleDeleteComment,
         canDeleteComment,
         handleSaveDetailNotes,
         openCreateModal,
         openEditModal,
         openDeleteModal,
         handleSaveTask,
         handleConfirmDelete,
         fieldError,
         refreshBoard: () => router.refresh(),
      },
   };
}
