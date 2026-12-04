import { useMemo, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';

import { useStoreModal } from '@admin-web/components/modal';
import { ACCOUNT_ROLES } from '@admin-web/constants/marketing-workflow';
import { useDeepState } from '@admin-web/hooks/deep-state';
import { useTranslate } from '@admin-web/locale';
import { useServicesAccountCreate } from '@admin-web/services/account/create';
import { useServicesAccountUpdate } from '@admin-web/services/account/update';

import {
   CREATE_ACCOUNT_MODAL_ID,
   createAccountSchema,
   EDIT_ACCOUNT_MODAL_ID,
   editAccountSchema,
} from './constants';

import type * as Types from './type';

export function useLogic(properties: Types.Properties) {
   const { accounts, teams, currentAdminId } = properties;
   const router = useRouter();
   const modalActions = useStoreModal((store) => store.actions);
   const [isPending, startTransition] = useTransition();

   const { translate } = useTranslate({
      prefix: 'features.admin.accounts',
   });

   const { translate: translateRoot } = useTranslate({
      prefix: '',
   });

   const [state, setState] = useDeepState<Types.State>({
      search: '',
      roleFilter: '',
      statusFilter: '',
      teamFilter: '',
      createTeamIds: [],
      editingAccount: null,
      editTeamIds: [],
   });

   const createForm = useForm<Types.CreateFormValues>({
      resolver: zodResolver(createAccountSchema),
      defaultValues: {
         mode: 'create_password',
         email: '',
         password: '',
         fullName: '',
         role: 'member',
      },
      mode: 'onChange',
   });

   const editForm = useForm<Types.EditFormValues>({
      resolver: zodResolver(editAccountSchema),
      defaultValues: {
         fullName: '',
         role: 'member',
         isActive: true,
      },
      mode: 'onChange',
   });

   const selectedMode = useWatch({
      control: createForm.control,
      name: 'mode',
   });

   const activeTeams = useMemo(() => teams.filter((team) => team.is_active), [teams]);

   const filteredAccounts = useMemo(() => {
      const term = state.search.trim().toLowerCase();

      return accounts.filter((acc) => {
         if (term) {
            const matchName = acc.full_name.toLowerCase().includes(term);
            const matchEmail = acc.email.toLowerCase().includes(term);
            if (!matchName && !matchEmail) {
               return false;
            }
         }

         if (state.roleFilter && acc.role !== state.roleFilter) {
            return false;
         }

         if (state.statusFilter === 'active' && !acc.is_active) {
            return false;
         }

         if (state.statusFilter === 'inactive' && acc.is_active) {
            return false;
         }

         if (state.teamFilter && !acc.teams.some((team) => team.id === state.teamFilter)) {
            return false;
         }

         return true;
      });
   }, [accounts, state.roleFilter, state.search, state.statusFilter, state.teamFilter]);

   const openCreateModal = () => {
      createForm.reset({
         mode: 'create_password',
         email: '',
         password: '',
         fullName: '',
         role: 'member',
      });
      setState({ createTeamIds: [] });
      modalActions.openModal(CREATE_ACCOUNT_MODAL_ID);
   };

   const openEditModal = (account: Types.AccountWithTeams) => {
      editForm.reset({
         fullName: account.full_name,
         role: account.role,
         isActive: account.is_active,
      });
      setState({
         editingAccount: account,
         editTeamIds: account.teams.map((team) => team.id),
      });
      modalActions.openModal(EDIT_ACCOUNT_MODAL_ID);
   };

   const toggleCreateTeam = (teamId: string) => {
      const exists = state.createTeamIds.includes(teamId);
      setState({
         createTeamIds: exists
            ? state.createTeamIds.filter((id) => id !== teamId)
            : [...state.createTeamIds, teamId],
      });
   };

   const toggleEditTeam = (teamId: string) => {
      const exists = state.editTeamIds.includes(teamId);
      setState({
         editTeamIds: exists
            ? state.editTeamIds.filter((id) => id !== teamId)
            : [...state.editTeamIds, teamId],
      });
   };

   const onSubmitCreate = createForm.handleSubmit((values) => {
      startTransition(async () => {
         const response = await useServicesAccountCreate({
            mode: values.mode,
            email: values.email,
            password: values.password,
            fullName: values.fullName,
            role: values.role,
            teamIds: state.createTeamIds,
         });

         if (response.error) {
            const msg =
               response.message.startsWith('services.') || response.message.startsWith('features.')
                  ? translateRoot(response.message)
                  : response.message;
            toast.error(msg);
            return;
         }

         toast.success(
            translate(values.mode === 'create_password' ? 'toast.created_password' : 'toast.created_invite'),
         );
         modalActions.closeModal(CREATE_ACCOUNT_MODAL_ID);
         router.refresh();
      });
   });

   const onSubmitEdit = editForm.handleSubmit((values) => {
      const target = state.editingAccount;
      if (!target) {
         return;
      }

      startTransition(async () => {
         const response = await useServicesAccountUpdate({
            id: target.id,
            fullName: values.fullName,
            role: values.role,
            isActive: values.isActive,
            teamIds: state.editTeamIds,
         });

         if (response.error) {
            const msg = response.message.startsWith('services.')
               ? translateRoot(response.message)
               : response.message;
            toast.error(msg);
            return;
         }

         toast.success(translate('toast.updated'));
         modalActions.closeModal(EDIT_ACCOUNT_MODAL_ID);
         router.refresh();
      });
   });

   const isEditingSelf = Boolean(state.editingAccount && state.editingAccount.id === currentAdminId);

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
         selectedMode,
         roles: ACCOUNT_ROLES,
         teams,
         activeTeams,
         filteredAccounts,
         currentAdminId,
         isEditingSelf,
         createErrors: createForm.formState.errors,
         editErrors: editForm.formState.errors,
      },
      func: {
         translate,
         translateRoot,
         setState,
         createRegister: createForm.register,
         setCreateMode: (mode: 'create_password' | 'invite_email') =>
            createForm.setValue('mode', mode, { shouldValidate: true }),
         editRegister: editForm.register,
         openCreateModal,
         openEditModal,
         toggleCreateTeam,
         toggleEditTeam,
         onSubmitCreate,
         onSubmitEdit,
         resolveFieldError,
         closeCreateModal: () => modalActions.closeModal(CREATE_ACCOUNT_MODAL_ID),
         closeEditModal: () => modalActions.closeModal(EDIT_ACCOUNT_MODAL_ID),
      },
   };
}
