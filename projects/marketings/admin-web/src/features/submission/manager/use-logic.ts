import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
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
import { useServicesSubmissionDelete } from '@admin-web/services/submission/delete';
import { useServicesSubmissionSave } from '@admin-web/services/submission/save';
import { useServicesSubmissionUpdateStatus } from '@admin-web/services/submission/update-status';
import { useStoreModal } from '@admin-web/stores/modal';

import {
   computeIsoWeekFromDate,
   DELETE_SUBMISSION_MODAL_ID,
   DETAIL_SUBMISSION_MODAL_ID,
   formatIsoWeekTag,
   getTodayIsoDate,
   isUpcomingWithinDays,
   SAVE_SUBMISSION_MODAL_ID,
   schema,
} from './constants';

import type { RealtimeEventName } from '@admin-web/adapters/realtime/type';
import type * as Types from './type';

const SUBMISSION_REALTIME_EVENTS: readonly RealtimeEventName[] = [
   'submission_status_updated',
   'submission_sync',
   'sticky_note_sync',
] as const;

export function useLogic(properties: Types.Properties) {
   const { mode, currentAccount, teams, options, submissions, teamMembers, initialTeamId } = properties;

   const router = useRouter();
   const modalActions = useStoreModal((store) => store.actions);
   const [isPending, startTransition] = useTransition();

   const { translate, locale } = useTranslate({
      prefix: 'features.submissions',
   });

   const { translate: translateRoot } = useTranslate({
      prefix: '',
   });

   const [state, setState] = useDeepState<Types.State>({
      layout: 'table',
      search: '',
      teamFilter: initialTeamId ?? '',
      brandFilter: '',
      submitTypeFilter: '',
      statusFilter: '',
      weekFilter: '',
      editingSubmission: null,
      detailSubmission: null,
      deletingSubmission: null,
      updatingStatusId: null,
   });

   const activeStatuses = useMemo(
      () => options.submissionStatuses.filter((item) => item.is_active),
      [options.submissionStatuses],
   );

   const statusLookup = useMemo(
      () => new Map(options.submissionStatuses.map((opt) => [opt.id, opt])),
      [options.submissionStatuses],
   );

   const [overlay, setOverlay] = useState<Types.SubmissionOverlayState>({
      baseRef: submissions,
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

   const applySubmissionPatch = useCallback(
      (
         submissionId: string,
         updater: (prev?: Types.SubmissionLivePatch) => Types.SubmissionLivePatch | null,
      ) => {
         setOverlay((current) => {
            const basePatches = current.baseRef === submissions ? current.patches : {};
            const nextPatch = updater(basePatches[submissionId]);
            const nextPatches = { ...basePatches };

            if (nextPatch === null) {
               delete nextPatches[submissionId];
            } else {
               nextPatches[submissionId] = nextPatch;
            }

            return {
               baseRef: submissions,
               patches: nextPatches,
            };
         });
      },
      [submissions],
   );

   const liveSubmissions = useMemo(() => {
      if (overlay.baseRef !== submissions || Object.keys(overlay.patches).length === 0) {
         return submissions;
      }

      return submissions.map((item) => {
         const patch = overlay.patches[item.id];
         if (!patch) {
            return item;
         }

         const nextStatusId = patch.status_id !== undefined ? patch.status_id : item.status_id;
         return {
            ...item,
            status_id: nextStatusId,
            status:
               patch.status_id !== undefined
                  ? nextStatusId
                     ? (statusLookup.get(nextStatusId) ?? null)
                     : null
                  : item.status,
         };
      });
   }, [overlay, statusLookup, submissions]);

   const realtimeTopics = useMemo(() => {
      return mode === 'leader'
         ? teams.map((team) => getTeamChannelTopic(team.id))
         : [getMemberChannelTopic(currentAccount.account.id)];
   }, [currentAccount.account.id, mode, teams]);

   const { status: realtimeStatus } = useRealtimeSync({
      topics: realtimeTopics,
      events: SUBMISSION_REALTIME_EVENTS,
      enabled: mode === 'member' || teams.length > 0,
      onReconnectSync: scheduleRefresh,
      onEvent: (incoming) => {
         if (incoming.event === 'submission_status_updated') {
            applySubmissionPatch(incoming.payload.submissionId, (prev) => ({
               ...prev,
               status_id: incoming.payload.statusId,
            }));
            return;
         }

         if (incoming.event === 'submission_sync' || (mode === 'leader' && incoming.event === 'sticky_note_sync')) {
            scheduleRefresh();
         }
      },
   });

   const canCreate = currentAccount.isSuperAdmin || currentAccount.isMember;
   const canUpdateStatus = currentAccount.isSuperAdmin || currentAccount.isLeader;
   const canDelete = currentAccount.isSuperAdmin;

   const missingPrerequisites = useMemo(() => {
      const missing: string[] = [];
      if (teams.length === 0) {
         missing.push(translate('prerequisites.teams'));
      }
      return missing;
   }, [teams.length, translate]);

   const brandSuggestions = useMemo(() => {
      return Array.from(
         new Set(liveSubmissions.map((item) => item.brand_name.trim()).filter((value) => value.length > 0)),
      ).sort((a, b) => a.localeCompare(b));
   }, [liveSubmissions]);

   const submitTypeSuggestions = useMemo(() => {
      return Array.from(
         new Set(liveSubmissions.map((item) => item.submit_type_name.trim()).filter((value) => value.length > 0)),
      ).sort((a, b) => a.localeCompare(b));
   }, [liveSubmissions]);

   const memberRoleSuggestions = useMemo(() => {
      return Array.from(
         new Set(liveSubmissions.map((item) => item.member_role_name.trim()).filter((value) => value.length > 0)),
      ).sort((a, b) => a.localeCompare(b));
   }, [liveSubmissions]);

   const form = useForm<Types.FormValues>({
      resolver: zodResolver(schema),
      mode: 'onChange',
      defaultValues: {
         teamId: teams[0]?.id ?? '',
         memberId: currentAccount.account.id,
         eventName: '',
         eventDate: getTodayIsoDate(),
         brandName: '',
         memberRoleName: '',
         submitTypeName: '',
         eventBrief: '',
         statusId: activeStatuses[0]?.id ?? '',
      },
   });

   const watchedTeamId = useWatch({ control: form.control, name: 'teamId' });
   const watchedEventDate = useWatch({ control: form.control, name: 'eventDate' });

   const previewIsoWeek = useMemo(() => computeIsoWeekFromDate(watchedEventDate ?? ''), [watchedEventDate]);

   const selectableMembersForTeam = useMemo(() => {
      if (!currentAccount.isSuperAdmin) {
         return [];
      }

      const filtered = teamMembers
         .filter((entry) => !watchedTeamId || entry.teamId === watchedTeamId)
         .map((entry) => entry.account);

      const seen = new Map<string, Types.MemberLite>();
      seen.set(currentAccount.account.id, {
         id: currentAccount.account.id,
         full_name: currentAccount.account.full_name,
         email: currentAccount.account.email,
         role: currentAccount.account.role,
      });

      filtered.forEach((account) => {
         seen.set(account.id, account);
      });

      return Array.from(seen.values());
   }, [currentAccount.account, currentAccount.isSuperAdmin, teamMembers, watchedTeamId]);

   const weekFilterOptions = useMemo(() => {
      const unique = new Map<string, { isoYear: number; weekNumber: number }>();

      liveSubmissions.forEach((item) => {
         const key = `${item.iso_year}-${item.week_number}`;
         if (!unique.has(key)) {
            unique.set(key, { isoYear: item.iso_year, weekNumber: item.week_number });
         }
      });

      return Array.from(unique.entries())
         .sort((a, b) => b[1].isoYear - a[1].isoYear || b[1].weekNumber - a[1].weekNumber)
         .map(([key, info]) => ({
            value: key,
            label: formatIsoWeekTag(info.isoYear, info.weekNumber),
         }));
   }, [liveSubmissions]);

   const filteredSubmissions = useMemo(() => {
      const keyword = state.search.trim().toLowerCase();

      return liveSubmissions.filter((item) => {
         if (state.teamFilter && item.team_id !== state.teamFilter) {
            return false;
         }
         if (state.brandFilter && item.brand_name.trim().toLowerCase() !== state.brandFilter.toLowerCase()) {
            return false;
         }
         if (
            state.submitTypeFilter &&
            item.submit_type_name.trim().toLowerCase() !== state.submitTypeFilter.toLowerCase()
         ) {
            return false;
         }
         if (state.statusFilter && (item.status_id ?? '') !== state.statusFilter) {
            return false;
         }
         if (state.weekFilter && `${item.iso_year}-${item.week_number}` !== state.weekFilter) {
            return false;
         }
         if (keyword) {
            const haystack = [
               item.event_name,
               item.event_brief,
               item.member?.full_name ?? '',
               item.member?.email ?? '',
               item.team?.name ?? '',
               item.brand_name,
               item.submit_type_name,
               item.member_role_name,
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
      liveSubmissions,
      state.brandFilter,
      state.search,
      state.statusFilter,
      state.submitTypeFilter,
      state.teamFilter,
      state.weekFilter,
   ]);

   const weekGroups = useMemo<Types.WeekGroup[]>(() => {
      const grouped = new Map<string, Types.WeekGroup>();

      filteredSubmissions.forEach((item) => {
         const key = `${item.iso_year}-${item.week_number}`;
         const existing = grouped.get(key);
         if (existing) {
            existing.items.push(item);
         } else {
            grouped.set(key, {
               key,
               isoYear: item.iso_year,
               weekNumber: item.week_number,
               items: [item],
            });
         }
      });

      return Array.from(grouped.values()).sort(
         (a, b) => b.isoYear - a.isoYear || b.weekNumber - a.weekNumber,
      );
   }, [filteredSubmissions]);

   const summaryStats = useMemo(() => {
      const firstStatus = activeStatuses[0] ?? null;
      const upcomingCount = liveSubmissions.filter((item) => isUpcomingWithinDays(item.event_date, 14)).length;
      const firstStatusCount = firstStatus
         ? liveSubmissions.filter((item) => item.status_id === firstStatus.id).length
         : 0;

      return {
         total: liveSubmissions.length,
         upcomingCount,
         weeksCount: weekFilterOptions.length,
         firstStatusLabel: firstStatus
            ? getLocalizedLabel(firstStatus.label_i18n, locale)
            : translate('stats.pending_default'),
         firstStatusCount,
      };
   }, [activeStatuses, liveSubmissions, locale, translate, weekFilterOptions.length]);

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
      setState({ editingSubmission: null });
      form.reset({
         teamId: state.teamFilter || teams[0]?.id || '',
         memberId: currentAccount.account.id,
         eventName: '',
         eventDate: getTodayIsoDate(),
         brandName: '',
         memberRoleName: '',
         submitTypeName: '',
         eventBrief: '',
         statusId: activeStatuses[0]?.id ?? '',
      });
      modalActions.openModal(SAVE_SUBMISSION_MODAL_ID);
   };

   const openEditModal = (submission: Types.SubmissionItem) => {
      setState({ editingSubmission: submission });
      form.reset({
         teamId: submission.team_id,
         memberId: submission.member_id,
         eventName: submission.event_name,
         eventDate: submission.event_date,
         brandName: submission.brand_name,
         memberRoleName: submission.member_role_name,
         submitTypeName: submission.submit_type_name,
         eventBrief: submission.event_brief,
         statusId: submission.status_id ?? '',
      });
      modalActions.closeModal(DETAIL_SUBMISSION_MODAL_ID);
      modalActions.openModal(SAVE_SUBMISSION_MODAL_ID);
   };

   const openDetailModal = (submission: Types.SubmissionItem) => {
      setState({ detailSubmission: submission });
      modalActions.openModal(DETAIL_SUBMISSION_MODAL_ID);
   };

   const openDeleteModal = (submission: Types.SubmissionItem) => {
      setState({ deletingSubmission: submission });
      modalActions.openModal(DELETE_SUBMISSION_MODAL_ID);
   };

   const handleSubmit = form.handleSubmit((values) => {
      startTransition(async () => {
         const response = await useServicesSubmissionSave({
            id: state.editingSubmission?.id,
            teamId: values.teamId,
            memberId: currentAccount.isSuperAdmin ? values.memberId : undefined,
            eventName: values.eventName,
            eventDate: values.eventDate,
            brandName: values.brandName,
            memberRoleName: values.memberRoleName,
            submitTypeName: values.submitTypeName,
            eventBrief: values.eventBrief,
            statusId: canUpdateStatus ? values.statusId || null : undefined,
         });

         if (response.error) {
            toast.error(resolveErrorMessage(response.message));
            return;
         }

         toast.success(
            state.editingSubmission ? translate('toast.updated') : translate('toast.created'),
         );
         modalActions.closeModal(SAVE_SUBMISSION_MODAL_ID);
         router.refresh();
      });
   });

   const handleQuickStatusChange = (submission: Types.SubmissionItem, nextStatusId: string) => {
      if (!canUpdateStatus) {
         return;
      }

      setState({ updatingStatusId: submission.id });
      applySubmissionPatch(submission.id, (prev) => ({
         ...prev,
         status_id: nextStatusId || null,
      }));

      startTransition(async () => {
         const response = await useServicesSubmissionUpdateStatus({
            id: submission.id,
            statusId: nextStatusId || null,
         });

         setState({ updatingStatusId: null });

         if (response.error) {
            applySubmissionPatch(submission.id, (prev) => ({
               ...prev,
               status_id: submission.status_id,
            }));
            toast.error(resolveErrorMessage(response.message));
            return;
         }

         if (state.detailSubmission?.id === submission.id) {
            const nextStatus = options.submissionStatuses.find((opt) => opt.id === nextStatusId) ?? null;
            setState({
               detailSubmission: {
                  ...state.detailSubmission,
                  status_id: nextStatusId || null,
                  status: nextStatus,
               },
            });
         }

         toast.success(translate('toast.status_updated'));
         router.refresh();
      });
   };

   const handleConfirmDelete = () => {
      const target = state.deletingSubmission;
      if (!target || !canDelete) {
         return;
      }

      startTransition(async () => {
         const response = await useServicesSubmissionDelete({ id: target.id });

         if (response.error) {
            toast.error(resolveErrorMessage(response.message));
            return;
         }

         toast.success(translate('toast.deleted'));
         modalActions.closeModal(DELETE_SUBMISSION_MODAL_ID);
         setState({ deletingSubmission: null });
         router.refresh();
      });
   };

   const canEditSubmission = (submission: Types.SubmissionItem): boolean => {
      if (currentAccount.isSuperAdmin) {
         return true;
      }
      if (currentAccount.isLeader) {
         return currentAccount.teamIds.includes(submission.team_id);
      }
      return submission.member_id === currentAccount.account.id;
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
         teams,
         activeStatuses,
         brandSuggestions,
         submitTypeSuggestions,
         memberRoleSuggestions,
         allStatuses: options.submissionStatuses,
         selectableMembersForTeam,
         weekFilterOptions,
         filteredSubmissions,
         weekGroups,
         summaryStats,
         canCreate,
         canUpdateStatus,
         canDelete,
         missingPrerequisites,
         previewIsoWeek,
         isSuperAdmin: currentAccount.isSuperAdmin,
         realtimeStatus,
         errors: form.formState.errors,
      },
      func: {
         translate,
         translateRoot,
         setState,
         register: form.register,
         formatOptionLabel,
         openCreateModal,
         openEditModal,
         openDetailModal,
         openDeleteModal,
         handleSubmit,
         handleQuickStatusChange,
         handleConfirmDelete,
         canEditSubmission,
         fieldError,
      },
   };
}
