import { useMemo, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';

import { useStoreModal } from '@admin-web/components/modal';
import {
   COLOR_SWATCHES,
   getLocalizedLabel,
   toSnakeCase,
   TRANSITION_REQUIRED_FIELDS,
} from '@admin-web/constants/marketing-workflow';
import { useDeepState } from '@admin-web/hooks/deep-state';
import { useTranslate } from '@admin-web/locale';
import { useServicesKanbanColumnDelete } from '@admin-web/services/kanban/column-delete';
import { useServicesKanbanColumnReorder } from '@admin-web/services/kanban/column-reorder';
import { useServicesKanbanColumnSave } from '@admin-web/services/kanban/column-save';
import { useServicesKanbanTransitionDelete } from '@admin-web/services/kanban/transition-delete';
import { useServicesKanbanTransitionSave } from '@admin-web/services/kanban/transition-save';

import {
   DELETE_COLUMN_MODAL_ID,
   DELETE_TRANSITION_MODAL_ID,
   kanbanColumnSchema,
   kanbanTransitionSchema,
   SAVE_COLUMN_MODAL_ID,
   SAVE_TRANSITION_MODAL_ID,
} from './constants';

import type * as Types from './type';

export function useLogic(properties: Types.Properties) {
   const { columns, transitions, roles } = properties;
   const router = useRouter();
   const modalActions = useStoreModal((store) => store.actions);
   const [isPending, startTransition] = useTransition();

   const { translate, locale } = useTranslate({
      prefix: 'features.admin.kanban',
   });

   const { translate: translateRoot } = useTranslate({
      prefix: '',
   });

   const [state, setState] = useDeepState<Types.State>({
      activeTab: 'columns',
      editingColumn: null,
      deletingColumn: null,
      editingTransition: null,
      deletingTransition: null,
   });

   const columnForm = useForm<Types.ColumnFormValues>({
      resolver: zodResolver(kanbanColumnSchema),
      defaultValues: {
         slug: '',
         labelEn: '',
         labelVi: '',
         color: COLOR_SWATCHES[0],
         defaultOrderIndex: 0,
         isSubmitColumn: false,
         isTerminal: false,
         isActive: true,
      },
      mode: 'onChange',
   });

   const transitionForm = useForm<Types.TransitionFormValues>({
      resolver: zodResolver(kanbanTransitionSchema),
      defaultValues: {
         fromColumnId: '',
         toColumnId: '',
         allowedRoles: ['leader', 'super_admin'],
         requiredFields: [],
         promptEn: '',
         promptVi: '',
         isActive: true,
      },
      mode: 'onChange',
   });

   const watchedColumn = useWatch({
      control: columnForm.control,
   });

   const watchedTransition = useWatch({
      control: transitionForm.control,
   });

   const sortedColumns = useMemo(() => {
      return [...columns].sort((a, b) => a.default_order_index - b.default_order_index);
   }, [columns]);

   const columnById = useMemo(() => {
      const map: Record<string, Types.KanbanColumn> = {};
      for (const col of sortedColumns) {
         map[col.id] = col;
      }
      return map;
   }, [sortedColumns]);

   const activeColumns = useMemo(() => {
      return sortedColumns.filter((col) => col.is_active);
   }, [sortedColumns]);

   const activeRoles = useMemo(() => roles.filter((role) => role.is_active), [roles]);

   const roleByCode = useMemo(() => {
      const map: Record<string, Types.WorkspaceRole> = {};
      for (const role of roles) {
         map[role.code] = role;
      }
      return map;
   }, [roles]);

   const getRoleLabel = (code: string) => {
      const resolved = roleByCode[code];
      if (resolved) {
         return getLocalizedLabel(resolved.label_i18n, locale, code);
      }
      if (code === 'super_admin' || code === 'leader' || code === 'member') {
         return translateRoot(`common.roles.${code}`);
      }
      return code;
   };

   const getRoleColor = (code: string) => {
      return roleByCode[code]?.color ?? '#64748b';
   };

   const flowRows = useMemo<Types.FlowRow[]>(() => {
      return activeColumns.map((col) => {
         const outgoing: Types.FlowTarget[] = [];
         const allowedTargetIds = new Set<string>();

         for (const rule of transitions) {
            if (!rule.is_active || rule.from_column_id !== col.id) {
               continue;
            }
            const target = columnById[rule.to_column_id];
            if (target && target.is_active) {
               outgoing.push({ transition: rule, target });
               allowedTargetIds.add(target.id);
            }
         }

         const blockedTargets = activeColumns.filter(
            (candidate) => candidate.id !== col.id && !allowedTargetIds.has(candidate.id),
         );

         return {
            column: col,
            outgoing,
            blockedTargets,
         };
      });
   }, [activeColumns, columnById, transitions]);

   const resolveMessage = (message: string) => {
      if (message.startsWith('services.') || message.startsWith('features.')) {
         return translateRoot(message);
      }
      return message;
   };

   const resolveFieldError = (message?: string) => {
      if (!message) {
         return undefined;
      }
      return resolveMessage(message);
   };

   const openCreateColumnModal = () => {
      setState({ editingColumn: null });
      columnForm.reset({
         slug: '',
         labelEn: '',
         labelVi: '',
         color: COLOR_SWATCHES[1],
         defaultOrderIndex: sortedColumns.length,
         isSubmitColumn: false,
         isTerminal: false,
         isActive: true,
      });
      modalActions.openModal(SAVE_COLUMN_MODAL_ID);
   };

   const openEditColumnModal = (column: Types.KanbanColumn) => {
      setState({ editingColumn: column });
      columnForm.reset({
         slug: column.slug,
         labelEn: column.label_i18n.en ?? '',
         labelVi: column.label_i18n.vi ?? '',
         color: column.color || COLOR_SWATCHES[0],
         defaultOrderIndex: column.default_order_index,
         isSubmitColumn: column.is_submit_column,
         isTerminal: column.is_terminal,
         isActive: column.is_active,
      });
      modalActions.openModal(SAVE_COLUMN_MODAL_ID);
   };

   const handleColumnLabelEnChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      if (state.editingColumn || columnForm.formState.dirtyFields.slug) {
         return;
      }
      const generated = toSnakeCase(event.target.value);
      if (generated) {
         columnForm.setValue('slug', generated, { shouldValidate: true, shouldDirty: false });
      }
   };

   const onSubmitColumn = columnForm.handleSubmit((values) => {
      startTransition(async () => {
         const response = await useServicesKanbanColumnSave({
            id: state.editingColumn?.id,
            slug: values.slug,
            labelI18n: {
               en: values.labelEn,
               vi: values.labelVi,
            },
            color: values.color || COLOR_SWATCHES[0],
            defaultOrderIndex: values.defaultOrderIndex,
            isSubmitColumn: values.isSubmitColumn,
            isTerminal: values.isTerminal,
            isActive: values.isActive,
         });

         if (response.error) {
            toast.error(resolveMessage(response.message));
            return;
         }

         toast.success(translate('columns_panel.toast.saved'));
         modalActions.closeModal(SAVE_COLUMN_MODAL_ID);
         router.refresh();
      });
   });

   const handleReorderColumn = (column: Types.KanbanColumn, direction: 'up' | 'down') => {
      startTransition(async () => {
         const response = await useServicesKanbanColumnReorder({
            id: column.id,
            direction,
         });

         if (response.error) {
            toast.error(resolveMessage(response.message));
            return;
         }

         toast.success(translate('columns_panel.toast.reordered'));
         router.refresh();
      });
   };

   const handleToggleColumnActive = (column: Types.KanbanColumn) => {
      startTransition(async () => {
         const response = await useServicesKanbanColumnSave({
            id: column.id,
            slug: column.slug,
            labelI18n: column.label_i18n,
            color: column.color,
            defaultOrderIndex: column.default_order_index,
            isSubmitColumn: column.is_submit_column,
            isTerminal: column.is_terminal,
            isActive: !column.is_active,
         });

         if (response.error) {
            toast.error(resolveMessage(response.message));
            return;
         }

         toast.success(translate('columns_panel.toast.saved'));
         router.refresh();
      });
   };

   const openDeleteColumnModal = (column: Types.KanbanColumn) => {
      setState({ deletingColumn: column });
      modalActions.openModal(DELETE_COLUMN_MODAL_ID);
   };

   const handleConfirmDeleteColumn = () => {
      const target = state.deletingColumn;
      if (!target) {
         return;
      }

      startTransition(async () => {
         const response = await useServicesKanbanColumnDelete({ id: target.id });

         if (response.error) {
            toast.error(resolveMessage(response.message));
            modalActions.closeModal(DELETE_COLUMN_MODAL_ID);
            return;
         }

         toast.success(translate('columns_panel.toast.deleted'));
         modalActions.closeModal(DELETE_COLUMN_MODAL_ID);
         router.refresh();
      });
   };

   const openCreateTransitionModal = () => {
      setState({ editingTransition: null });
      transitionForm.reset({
         fromColumnId: activeColumns[0]?.id ?? sortedColumns[0]?.id ?? '',
         toColumnId: activeColumns[1]?.id ?? sortedColumns[1]?.id ?? '',
         allowedRoles: ['leader', 'super_admin'],
         requiredFields: [],
         promptEn: '',
         promptVi: '',
         isActive: true,
      });
      modalActions.openModal(SAVE_TRANSITION_MODAL_ID);
   };

   const openEditTransitionModal = (rule: Types.KanbanTransition) => {
      setState({ editingTransition: rule });
      transitionForm.reset({
         fromColumnId: rule.from_column_id,
         toColumnId: rule.to_column_id,
         allowedRoles: [...rule.allowed_roles],
         requiredFields: [...rule.required_fields],
         promptEn: rule.popup_prompt_i18n?.en ?? '',
         promptVi: rule.popup_prompt_i18n?.vi ?? '',
         isActive: rule.is_active,
      });
      modalActions.openModal(SAVE_TRANSITION_MODAL_ID);
   };

   const toggleAllowedRole = (role: string) => {
      const current = transitionForm.getValues('allowedRoles');
      const next = current.includes(role) ? current.filter((item) => item !== role) : [...current, role];
      transitionForm.setValue('allowedRoles', next, { shouldValidate: true, shouldDirty: true });
   };

   const toggleRequiredField = (field: Types.TransitionRequiredField) => {
      const current = transitionForm.getValues('requiredFields');
      const next = current.includes(field) ? current.filter((item) => item !== field) : [...current, field];
      transitionForm.setValue('requiredFields', next, { shouldValidate: true, shouldDirty: true });
   };

   const onSubmitTransition = transitionForm.handleSubmit((values) => {
      startTransition(async () => {
         const hasRequiredFields = values.requiredFields.length > 0;
         const response = await useServicesKanbanTransitionSave({
            id: state.editingTransition?.id,
            teamId: null,
            fromColumnId: values.fromColumnId,
            toColumnId: values.toColumnId,
            allowedRoles: values.allowedRoles,
            requiredFields: values.requiredFields,
            popupPromptI18n: hasRequiredFields
               ? {
                    en: values.promptEn,
                    vi: values.promptVi,
                 }
               : null,
            isActive: values.isActive,
         });

         if (response.error) {
            toast.error(resolveMessage(response.message));
            return;
         }

         toast.success(translate('transitions_panel.toast.saved'));
         modalActions.closeModal(SAVE_TRANSITION_MODAL_ID);
         router.refresh();
      });
   });

   const handleToggleTransitionActive = (rule: Types.KanbanTransition) => {
      startTransition(async () => {
         const response = await useServicesKanbanTransitionSave({
            id: rule.id,
            teamId: null,
            fromColumnId: rule.from_column_id,
            toColumnId: rule.to_column_id,
            allowedRoles: rule.allowed_roles,
            requiredFields: rule.required_fields,
            popupPromptI18n: rule.popup_prompt_i18n,
            isActive: !rule.is_active,
         });

         if (response.error) {
            toast.error(resolveMessage(response.message));
            return;
         }

         toast.success(translate('transitions_panel.toast.saved'));
         router.refresh();
      });
   };

   const openDeleteTransitionModal = (rule: Types.KanbanTransition) => {
      setState({ deletingTransition: rule });
      modalActions.openModal(DELETE_TRANSITION_MODAL_ID);
   };

   const handleConfirmDeleteTransition = () => {
      const target = state.deletingTransition;
      if (!target) {
         return;
      }

      startTransition(async () => {
         const response = await useServicesKanbanTransitionDelete({ id: target.id });

         if (response.error) {
            toast.error(resolveMessage(response.message));
            modalActions.closeModal(DELETE_TRANSITION_MODAL_ID);
            return;
         }

         toast.success(translate('transitions_panel.toast.deleted'));
         modalActions.closeModal(DELETE_TRANSITION_MODAL_ID);
         router.refresh();
      });
   };

   return {
      state,
      param: {
         isPending,
         locale,
         sortedColumns,
         columnById,
         transitions,
         flowRows,
         swatches: COLOR_SWATCHES,
         roles: activeRoles,
         requiredFields: TRANSITION_REQUIRED_FIELDS,
         watchedColumn,
         watchedTransition,
         columnErrors: columnForm.formState.errors,
         transitionErrors: transitionForm.formState.errors,
      },
      func: {
         translate,
         translateRoot,
         getLocalizedLabel,
         getRoleLabel,
         getRoleColor,
         setState,
         resolveFieldError,
         registerColumn: columnForm.register,
         setColumnColor: (hex: string) => columnForm.setValue('color', hex, { shouldDirty: true }),
         handleColumnLabelEnChange,
         openCreateColumnModal,
         openEditColumnModal,
         onSubmitColumn,
         handleReorderColumn,
         handleToggleColumnActive,
         openDeleteColumnModal,
         handleConfirmDeleteColumn,
         closeColumnModal: () => modalActions.closeModal(SAVE_COLUMN_MODAL_ID),
         registerTransition: transitionForm.register,
         toggleAllowedRole,
         toggleRequiredField,
         openCreateTransitionModal,
         openEditTransitionModal,
         onSubmitTransition,
         handleToggleTransitionActive,
         openDeleteTransitionModal,
         handleConfirmDeleteTransition,
         closeTransitionModal: () => modalActions.closeModal(SAVE_TRANSITION_MODAL_ID),
      },
   };
}
