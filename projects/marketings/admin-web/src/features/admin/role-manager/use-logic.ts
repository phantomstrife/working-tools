import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

import {
   COLOR_SWATCHES,
   getLocalizedLabel,
   toSnakeCase,
} from '@admin-web/constants/marketing-workflow';
import { useDeepState } from '@admin-web/hooks/deep-state';
import { useTranslate } from '@admin-web/locale';
import { useServicesRoleDelete } from '@admin-web/services/role/delete';
import { useServicesRoleSave } from '@admin-web/services/role/save';
import { useStoreModal } from '@admin-web/stores/modal';

import { DELETE_ROLE_MODAL_ID, ROLE_PRESETS, SAVE_ROLE_MODAL_ID, schema } from './constants';

import type * as Types from './type';

export function useLogic(properties: Types.Properties) {
   const { roles } = properties;

   const router = useRouter();
   const modalActions = useStoreModal((store) => store.actions);
   const [isPending, startTransition] = useTransition();

   const { translate, locale } = useTranslate({
      prefix: 'features.admin.roles',
   });

   const { translate: translateRoot } = useTranslate({
      prefix: '',
   });

   const [state, setState] = useDeepState<Types.State>({
      editingRole: null,
      deletingRole: null,
   });

   const form = useForm<Types.FormValues>({
      resolver: zodResolver(schema),
      mode: 'onChange',
      defaultValues: {
         code: '',
         labelEn: '',
         labelVi: '',
         description: '',
         color: COLOR_SWATCHES[1],
         baseRole: 'member',
         canViewTeamTasks: true,
         canManageTeamTasks: false,
         canAccessStickyNotes: false,
         canManageWorkflow: false,
         isActive: true,
      },
   });

   const watchedColor = useWatch({ control: form.control, name: 'color' });

   const resolveErrorMessage = (rawMessage: string) => {
      if (rawMessage.startsWith('services.') || rawMessage.startsWith('features.')) {
         return translateRoot(rawMessage);
      }
      return rawMessage;
   };

   const openCreateModal = (preset?: (typeof ROLE_PRESETS)[number]) => {
      setState({ editingRole: null });
      form.reset({
         code: preset?.code ?? '',
         labelEn: preset?.labelEn ?? '',
         labelVi: preset?.labelVi ?? '',
         description: '',
         color: preset?.color ?? COLOR_SWATCHES[1],
         baseRole: preset?.baseRole ?? 'member',
         canViewTeamTasks: preset?.canViewTeamTasks ?? true,
         canManageTeamTasks: preset?.canManageTeamTasks ?? false,
         canAccessStickyNotes: preset?.canAccessStickyNotes ?? false,
         canManageWorkflow: preset?.canManageWorkflow ?? false,
         isActive: true,
      });
      modalActions.openModal(SAVE_ROLE_MODAL_ID);
   };

   const openEditModal = (role: Types.RoleWithUsage) => {
      if (role.is_system) {
         return;
      }

      setState({ editingRole: role });
      form.reset({
         code: role.code,
         labelEn: role.label_i18n.en ?? '',
         labelVi: role.label_i18n.vi ?? '',
         description: role.description ?? '',
         color: role.color || COLOR_SWATCHES[0],
         baseRole: role.base_role === 'leader' ? 'leader' : 'member',
         canViewTeamTasks: role.can_view_team_tasks,
         canManageTeamTasks: role.can_manage_team_tasks,
         canAccessStickyNotes: role.can_access_sticky_notes,
         canManageWorkflow: role.can_manage_workflow,
         isActive: role.is_active,
      });
      modalActions.openModal(SAVE_ROLE_MODAL_ID);
   };

   const openDeleteModal = (role: Types.RoleWithUsage) => {
      if (role.is_system) {
         return;
      }
      setState({ deletingRole: role });
      modalActions.openModal(DELETE_ROLE_MODAL_ID);
   };

   const handleLabelEnBlur = (value: string) => {
      if (!state.editingRole && !form.getValues('code').trim() && value.trim()) {
         form.setValue('code', toSnakeCase(value), { shouldValidate: true });
      }
   };

   const handleSubmit = form.handleSubmit((values) => {
      startTransition(async () => {
         const response = await useServicesRoleSave({
            id: state.editingRole?.id,
            code: values.code,
            labelI18n: { en: values.labelEn, vi: values.labelVi },
            description: values.description,
            color: values.color,
            baseRole: values.baseRole,
            canViewTeamTasks: values.canViewTeamTasks,
            canManageTeamTasks: values.canManageTeamTasks,
            canAccessStickyNotes: values.canAccessStickyNotes,
            canManageWorkflow: values.canManageWorkflow,
            isActive: values.isActive,
         });

         if (response.error) {
            toast.error(resolveErrorMessage(response.message));
            return;
         }

         toast.success(state.editingRole ? translate('toast.updated') : translate('toast.created'));
         modalActions.closeModal(SAVE_ROLE_MODAL_ID);
         router.refresh();
      });
   });

   const handleConfirmDelete = () => {
      const target = state.deletingRole;
      if (!target) {
         return;
      }

      startTransition(async () => {
         const response = await useServicesRoleDelete({ id: target.id });

         if (response.error) {
            toast.error(resolveErrorMessage(response.message));
            return;
         }

         toast.success(translate('toast.deleted'));
         modalActions.closeModal(DELETE_ROLE_MODAL_ID);
         setState({ deletingRole: null });
         router.refresh();
      });
   };

   const fieldError = (key?: string): string | undefined => {
      if (!key) {
         return undefined;
      }
      return key.startsWith('features.') || key.startsWith('services.') ? translateRoot(key) : key;
   };

   const existingCodes = new Set(roles.map((r) => r.code));
   const availablePresets = ROLE_PRESETS.filter((preset) => !existingCodes.has(preset.code));

   return {
      state,
      param: {
         roles,
         locale,
         isPending,
         swatches: COLOR_SWATCHES,
         watchedColor,
         availablePresets,
         errors: form.formState.errors,
      },
      func: {
         translate,
         translateRoot,
         register: form.register,
         setColor: (color: string) => form.setValue('color', color, { shouldValidate: true }),
         handleLabelEnBlur,
         openCreateModal,
         openEditModal,
         openDeleteModal,
         handleSubmit,
         handleConfirmDelete,
         fieldError,
         formatRoleLabel: (role: Types.RoleWithUsage) => getLocalizedLabel(role.label_i18n, locale),
      },
   };
}
