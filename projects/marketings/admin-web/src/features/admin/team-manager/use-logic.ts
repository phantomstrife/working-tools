import { useMemo, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';

import { useStoreModal } from '@admin-web/components/modal';
import { toSlug } from '@admin-web/constants/marketing-workflow';
import { useDeepState } from '@admin-web/hooks/deep-state';
import { useTranslate } from '@admin-web/locale';
import { useServicesTeamRosterSync } from '@admin-web/services/team/roster-sync';
import { useServicesTeamSave } from '@admin-web/services/team/save';

import { ROSTER_MODAL_ID, SAVE_TEAM_MODAL_ID, teamSchema } from './constants';

import type * as Types from './type';

export function useLogic(properties: Types.Properties) {
   const { teams, accounts } = properties;
   const router = useRouter();
   const modalActions = useStoreModal((store) => store.actions);
   const [isPending, startTransition] = useTransition();

   const { translate } = useTranslate({
      prefix: 'features.admin.teams',
   });

   const { translate: translateRoot } = useTranslate({
      prefix: '',
   });

   const [state, setState] = useDeepState<Types.State>({
      search: '',
      expandedTeamIds: teams.slice(0, 2).map((team) => team.id),
      editingTeam: null,
      rosterTeam: null,
      rosterAccountIds: [],
      rosterSearch: '',
   });

   const form = useForm<Types.FormValues>({
      resolver: zodResolver(teamSchema),
      defaultValues: {
         name: '',
         slug: '',
         description: '',
         isActive: true,
      },
      mode: 'onChange',
   });

   const filteredTeams = useMemo(() => {
      const term = state.search.trim().toLowerCase();
      if (!term) {
         return teams;
      }

      return teams.filter(
         (team) =>
            team.name.toLowerCase().includes(term) ||
            team.slug.toLowerCase().includes(term) ||
            (team.description ?? '').toLowerCase().includes(term),
      );
   }, [state.search, teams]);

   const filteredRosterCandidates = useMemo(() => {
      const activeAccounts = accounts.filter((acc) => acc.is_active);
      const term = state.rosterSearch.trim().toLowerCase();
      const matched = term
         ? activeAccounts.filter(
              (acc) => acc.full_name.toLowerCase().includes(term) || acc.email.toLowerCase().includes(term),
           )
         : activeAccounts;

      return {
         leaders: matched.filter((acc) => acc.role === 'leader'),
         members: matched.filter((acc) => acc.role === 'member'),
         superAdmins: matched.filter((acc) => acc.role === 'super_admin'),
      };
   }, [accounts, state.rosterSearch]);

   const toggleExpand = (teamId: string) => {
      const exists = state.expandedTeamIds.includes(teamId);
      setState({
         expandedTeamIds: exists
            ? state.expandedTeamIds.filter((id) => id !== teamId)
            : [...state.expandedTeamIds, teamId],
      });
   };

   const openCreateModal = () => {
      setState({ editingTeam: null });
      form.reset({
         name: '',
         slug: '',
         description: '',
         isActive: true,
      });
      modalActions.openModal(SAVE_TEAM_MODAL_ID);
   };

   const openEditModal = (team: Types.TeamWithDetails) => {
      setState({ editingTeam: team });
      form.reset({
         name: team.name,
         slug: team.slug,
         description: team.description ?? '',
         isActive: team.is_active,
      });
      modalActions.openModal(SAVE_TEAM_MODAL_ID);
   };

   const handleNameChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      if (state.editingTeam || form.formState.dirtyFields.slug) {
         return;
      }
      form.setValue('slug', toSlug(event.target.value), {
         shouldValidate: true,
         shouldDirty: false,
      });
   };

   const onSubmitTeam = form.handleSubmit((values) => {
      startTransition(async () => {
         const response = await useServicesTeamSave({
            id: state.editingTeam?.id,
            name: values.name,
            slug: values.slug,
            description: values.description || null,
            isActive: values.isActive,
         });

         if (response.error) {
            const msg =
               response.message.startsWith('services.') || response.message.startsWith('features.')
                  ? translateRoot(response.message)
                  : response.message;
            toast.error(msg);
            return;
         }

         toast.success(translate('toast.saved'));
         modalActions.closeModal(SAVE_TEAM_MODAL_ID);
         router.refresh();
      });
   });

   const handleQuickToggleActive = (team: Types.TeamWithDetails) => {
      startTransition(async () => {
         const response = await useServicesTeamSave({
            id: team.id,
            name: team.name,
            slug: team.slug,
            description: team.description,
            isActive: !team.is_active,
         });

         if (response.error) {
            toast.error(translateRoot(response.message));
            return;
         }

         toast.success(translate('toast.saved'));
         router.refresh();
      });
   };

   const openRosterModal = (team: Types.TeamWithDetails) => {
      setState({
         rosterTeam: team,
         rosterAccountIds: team.members.map((member) => member.id),
         rosterSearch: '',
      });
      modalActions.openModal(ROSTER_MODAL_ID);
   };

   const toggleRosterAccount = (accountId: string) => {
      const exists = state.rosterAccountIds.includes(accountId);
      setState({
         rosterAccountIds: exists
            ? state.rosterAccountIds.filter((id) => id !== accountId)
            : [...state.rosterAccountIds, accountId],
      });
   };

   const handleSaveRoster = () => {
      const target = state.rosterTeam;
      if (!target) {
         return;
      }

      startTransition(async () => {
         const response = await useServicesTeamRosterSync({
            teamId: target.id,
            accountIds: state.rosterAccountIds,
         });

         if (response.error) {
            toast.error(translateRoot(response.message));
            return;
         }

         toast.success(translate('toast.roster_saved'));
         modalActions.closeModal(ROSTER_MODAL_ID);
         router.refresh();
      });
   };

   const handleQuickRemoveMember = (team: Types.TeamWithDetails, accountId: string) => {
      startTransition(async () => {
         const nextIds = team.members.filter((item) => item.id !== accountId).map((item) => item.id);
         const response = await useServicesTeamRosterSync({
            teamId: team.id,
            accountIds: nextIds,
         });

         if (response.error) {
            toast.error(translateRoot(response.message));
            return;
         }

         toast.success(translate('toast.roster_saved'));
         router.refresh();
      });
   };

   const resolveFieldError = (message?: string) => {
      if (!message) {
         return undefined;
      }
      return message.startsWith('features.') ? translateRoot(message) : message;
   };

   return {
      state,
      param: {
         isPending,
         filteredTeams,
         filteredRosterCandidates,
         errors: form.formState.errors,
      },
      func: {
         translate,
         translateRoot,
         setState,
         register: form.register,
         handleNameChange,
         toggleExpand,
         openCreateModal,
         openEditModal,
         onSubmitTeam,
         handleQuickToggleActive,
         openRosterModal,
         toggleRosterAccount,
         handleSaveRoster,
         handleQuickRemoveMember,
         resolveFieldError,
         closeTeamModal: () => modalActions.closeModal(SAVE_TEAM_MODAL_ID),
         closeRosterModal: () => modalActions.closeModal(ROSTER_MODAL_ID),
      },
   };
}
