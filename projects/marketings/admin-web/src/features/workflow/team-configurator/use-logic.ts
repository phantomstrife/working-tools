import { useMemo, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';

import { useStoreModal } from '@admin-web/components/modal';
import { getLocalizedLabel, TRANSITION_REQUIRED_FIELDS } from '@admin-web/constants/marketing-workflow';
import { useDeepState } from '@admin-web/hooks/deep-state';
import { useTranslate } from '@admin-web/locale';
import { ROUTE } from '@admin-web/routes/constants';
import { useServicesKanbanTransitionDelete } from '@admin-web/services/kanban/transition-delete';
import { useServicesKanbanTransitionSave } from '@admin-web/services/kanban/transition-save';
import { useServicesTeamWorkflowApplyDefaults } from '@admin-web/services/team-workflow/apply-defaults';
import { useServicesTeamWorkflowSaveColumns } from '@admin-web/services/team-workflow/save-columns';

import {
   DELETE_TEAM_OVERRIDE_MODAL_ID,
   SAVE_TEAM_OVERRIDE_MODAL_ID,
   teamTransitionSchema,
} from './constants';

import type * as Types from './type';

export function useLogic(properties: Types.Properties) {
   const { mode, teams, selectedTeam, globalColumns, teamColumns, globalTransitions, teamTransitions, roles } =
      properties;
   const router = useRouter();
   const modalActions = useStoreModal((store) => store.actions);
   const [isPending, startTransition] = useTransition();

   const { translate, locale } = useTranslate({
      prefix: 'features.workflow.configurator',
   });

   const { translate: translateRoot } = useTranslate({
      prefix: '',
   });

   const [state, setState] = useDeepState<Types.State>({
      draftOverride: null,
      editingOverride: null,
      deletingOverride: null,
      lockPairInModal: false,
   });

   const form = useForm<Types.OverrideFormValues>({
      resolver: zodResolver(teamTransitionSchema),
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

   const watchedValues = useWatch({
      control: form.control,
   });

   const globalColumnById = useMemo(() => {
      const map: Record<string, Types.KanbanColumn> = {};
      for (const col of globalColumns) {
         map[col.id] = col;
      }
      return map;
   }, [globalColumns]);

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

   const serverDraftKey = useMemo(() => {
      const activeSignature = teamColumns
         .filter((item) => item.is_active)
         .sort((a, b) => a.order_index - b.order_index)
         .map((item) => `${item.column_id}:${item.order_index}:${item.is_initial ? 1 : 0}`)
         .join('|');
      return `${selectedTeam?.id ?? 'none'}::${activeSignature}`;
   }, [selectedTeam?.id, teamColumns]);

   const serverDraftColumns = useMemo<Types.DraftColumn[]>(() => {
      return teamColumns
         .filter((item) => item.is_active && Boolean(globalColumnById[item.column_id]))
         .sort((a, b) => a.order_index - b.order_index)
         .map((item) => ({
            columnId: item.column_id,
            isInitial: item.is_initial,
         }));
   }, [globalColumnById, teamColumns]);

   const draftColumns = useMemo<Types.DraftColumn[]>(() => {
      if (state.draftOverride && state.draftOverride.key === serverDraftKey) {
         return state.draftOverride.columns;
      }
      return serverDraftColumns;
   }, [serverDraftColumns, serverDraftKey, state.draftOverride]);

   const activeColumnIdSet = useMemo(() => {
      return new Set(draftColumns.map((entry) => entry.columnId));
   }, [draftColumns]);

   const modalColumnChoices = useMemo(() => {
      if (draftColumns.length > 0) {
         return draftColumns
            .map((entry) => globalColumnById[entry.columnId])
            .filter((col): col is Types.KanbanColumn => Boolean(col));
      }
      return globalColumns;
   }, [draftColumns, globalColumnById, globalColumns]);

   const effectiveTransitions = useMemo<Types.EffectiveTransitionRow[]>(() => {
      const savedActiveIds = new Set(
         teamColumns.filter((item) => item.is_active).map((item) => item.column_id),
      );
      const effectiveColIds = savedActiveIds.size > 0 ? savedActiveIds : activeColumnIdSet;

      const globalByPair = new Map<string, Types.KanbanTransition>();
      for (const rule of globalTransitions) {
         const key = `${rule.from_column_id}->${rule.to_column_id}`;
         globalByPair.set(key, rule);
      }

      const overrideByPair = new Map<string, Types.KanbanTransition>();
      for (const rule of teamTransitions) {
         const key = `${rule.from_column_id}->${rule.to_column_id}`;
         overrideByPair.set(key, rule);
      }

      const orderedKeys: string[] = [];
      const seenKeys = new Set<string>();

      for (const rule of globalTransitions) {
         const key = `${rule.from_column_id}->${rule.to_column_id}`;
         const inActiveBoard = effectiveColIds.has(rule.from_column_id) && effectiveColIds.has(rule.to_column_id);
         if ((rule.is_active && inActiveBoard) || overrideByPair.has(key)) {
            if (!seenKeys.has(key)) {
               seenKeys.add(key);
               orderedKeys.push(key);
            }
         }
      }

      for (const rule of teamTransitions) {
         const key = `${rule.from_column_id}->${rule.to_column_id}`;
         if (!seenKeys.has(key)) {
            seenKeys.add(key);
            orderedKeys.push(key);
         }
      }

      const rows: Types.EffectiveTransitionRow[] = [];
      for (const pairKey of orderedKeys) {
         const teamOverride = overrideByPair.get(pairKey) ?? null;
         const globalRule = globalByPair.get(pairKey) ?? null;

         if (teamOverride) {
            rows.push({
               pairKey,
               source: teamOverride.is_active ? 'override' : 'disabled_override',
               rule: teamOverride,
               teamOverride,
               globalRule,
            });
         } else if (globalRule) {
            rows.push({
               pairKey,
               source: 'inherited',
               rule: globalRule,
               teamOverride: null,
               globalRule,
            });
         }
      }

      return rows;
   }, [activeColumnIdSet, globalTransitions, teamColumns, teamTransitions]);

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

   const updateDraftColumns = (nextColumns: Types.DraftColumn[]) => {
      let normalized = nextColumns;
      if (normalized.length > 0 && !normalized.some((item) => item.isInitial)) {
         normalized = normalized.map((item, idx) => ({
            ...item,
            isInitial: idx === 0,
         }));
      }

      setState({
         draftOverride: {
            key: serverDraftKey,
            columns: normalized,
         },
      });
   };

   const handleSelectTeam = (nextTeamId: string) => {
      setState({ draftOverride: null });
      if (mode === 'admin') {
         router.push(ROUTE.ADMIN.TEAM_WORKFLOW(nextTeamId));
         return;
      }
      router.push(`${ROUTE.LEADER.WORKFLOW}?teamId=${nextTeamId}`);
   };

   const handleAddColumn = (columnId: string) => {
      if (activeColumnIdSet.has(columnId)) {
         return;
      }
      updateDraftColumns([
         ...draftColumns,
         {
            columnId,
            isInitial: draftColumns.length === 0,
         },
      ]);
   };

   const handleRemoveColumn = (columnId: string) => {
      updateDraftColumns(draftColumns.filter((item) => item.columnId !== columnId));
   };

   const handleMoveColumn = (index: number, direction: 'up' | 'down') => {
      const swapIndex = direction === 'up' ? index - 1 : index + 1;
      if (swapIndex < 0 || swapIndex >= draftColumns.length) {
         return;
      }
      const next = [...draftColumns];
      const temp = next[index];
      next[index] = next[swapIndex];
      next[swapIndex] = temp;
      updateDraftColumns(next);
   };

   const handleSetInitial = (columnId: string) => {
      updateDraftColumns(
         draftColumns.map((item) => ({
            ...item,
            isInitial: item.columnId === columnId,
         })),
      );
   };

   const handleApplyDefaults = () => {
      if (!selectedTeam) {
         return;
      }

      startTransition(async () => {
         const response = await useServicesTeamWorkflowApplyDefaults({ teamId: selectedTeam.id });

         if (response.error) {
            toast.error(resolveMessage(response.message));
            return;
         }

         setState({ draftOverride: null });
         toast.success(translate('toast.defaults_applied'));
         router.refresh();
      });
   };

   const handleSaveColumns = () => {
      if (!selectedTeam) {
         return;
      }

      startTransition(async () => {
         const response = await useServicesTeamWorkflowSaveColumns({
            teamId: selectedTeam.id,
            activeColumns: draftColumns.map((entry, idx) => ({
               columnId: entry.columnId,
               orderIndex: idx,
               isInitial: entry.isInitial,
            })),
         });

         if (response.error) {
            toast.error(resolveMessage(response.message));
            return;
         }

         setState({ draftOverride: null });
         toast.success(translate('toast.columns_saved'));
         router.refresh();
      });
   };

   const openCreateOverrideModal = () => {
      setState({
         editingOverride: null,
         lockPairInModal: false,
      });
      form.reset({
         fromColumnId: modalColumnChoices[0]?.id ?? '',
         toColumnId: modalColumnChoices[1]?.id ?? '',
         allowedRoles: ['leader', 'super_admin'],
         requiredFields: [],
         promptEn: '',
         promptVi: '',
         isActive: true,
      });
      modalActions.openModal(SAVE_TEAM_OVERRIDE_MODAL_ID);
   };

   const openCustomizeGlobalModal = (globalRule: Types.KanbanTransition) => {
      setState({
         editingOverride: null,
         lockPairInModal: true,
      });
      form.reset({
         fromColumnId: globalRule.from_column_id,
         toColumnId: globalRule.to_column_id,
         allowedRoles: [...globalRule.allowed_roles],
         requiredFields: [...globalRule.required_fields],
         promptEn: globalRule.popup_prompt_i18n?.en ?? '',
         promptVi: globalRule.popup_prompt_i18n?.vi ?? '',
         isActive: globalRule.is_active,
      });
      modalActions.openModal(SAVE_TEAM_OVERRIDE_MODAL_ID);
   };

   const openEditOverrideModal = (teamOverride: Types.KanbanTransition) => {
      setState({
         editingOverride: teamOverride,
         lockPairInModal: true,
      });
      form.reset({
         fromColumnId: teamOverride.from_column_id,
         toColumnId: teamOverride.to_column_id,
         allowedRoles: [...teamOverride.allowed_roles],
         requiredFields: [...teamOverride.required_fields],
         promptEn: teamOverride.popup_prompt_i18n?.en ?? '',
         promptVi: teamOverride.popup_prompt_i18n?.vi ?? '',
         isActive: teamOverride.is_active,
      });
      modalActions.openModal(SAVE_TEAM_OVERRIDE_MODAL_ID);
   };

   const toggleAllowedRole = (role: string) => {
      const current = form.getValues('allowedRoles');
      const next = current.includes(role) ? current.filter((item) => item !== role) : [...current, role];
      form.setValue('allowedRoles', next, { shouldValidate: true, shouldDirty: true });
   };

   const toggleRequiredField = (field: Types.TransitionRequiredField) => {
      const current = form.getValues('requiredFields');
      const next = current.includes(field) ? current.filter((item) => item !== field) : [...current, field];
      form.setValue('requiredFields', next, { shouldValidate: true, shouldDirty: true });
   };

   const onSubmitOverride = form.handleSubmit((values) => {
      if (!selectedTeam) {
         return;
      }

      startTransition(async () => {
         const hasRequiredFields = values.requiredFields.length > 0;
         const response = await useServicesKanbanTransitionSave({
            id: state.editingOverride?.id,
            teamId: selectedTeam.id,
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

         toast.success(translate('toast.override_saved'));
         modalActions.closeModal(SAVE_TEAM_OVERRIDE_MODAL_ID);
         router.refresh();
      });
   });

   const openDeleteOverrideModal = (teamOverride: Types.KanbanTransition) => {
      setState({ deletingOverride: teamOverride });
      modalActions.openModal(DELETE_TEAM_OVERRIDE_MODAL_ID);
   };

   const handleConfirmDeleteOverride = () => {
      const target = state.deletingOverride;
      if (!target) {
         return;
      }

      startTransition(async () => {
         const response = await useServicesKanbanTransitionDelete({ id: target.id });

         if (response.error) {
            toast.error(resolveMessage(response.message));
            modalActions.closeModal(DELETE_TEAM_OVERRIDE_MODAL_ID);
            return;
         }

         toast.success(translate('toast.override_deleted'));
         modalActions.closeModal(DELETE_TEAM_OVERRIDE_MODAL_ID);
         router.refresh();
      });
   };

   return {
      state,
      param: {
         mode,
         teams,
         selectedTeam,
         globalColumns,
         globalColumnById,
         draftColumns,
         activeColumnIdSet,
         modalColumnChoices,
         effectiveTransitions,
         showEmptyWorkflowBanner: serverDraftColumns.length === 0 && draftColumns.length === 0,
         isPending,
         locale,
         roles: activeRoles,
         requiredFields: TRANSITION_REQUIRED_FIELDS,
         watchedValues,
         errors: form.formState.errors,
      },
      func: {
         translate,
         translateRoot,
         getLocalizedLabel,
         getRoleLabel,
         getRoleColor,
         resolveFieldError,
         handleSelectTeam,
         handleAddColumn,
         handleRemoveColumn,
         handleMoveColumn,
         handleSetInitial,
         handleApplyDefaults,
         handleSaveColumns,
         register: form.register,
         toggleAllowedRole,
         toggleRequiredField,
         openCreateOverrideModal,
         openCustomizeGlobalModal,
         openEditOverrideModal,
         onSubmitOverride,
         openDeleteOverrideModal,
         handleConfirmDeleteOverride,
         closeOverrideModal: () => modalActions.closeModal(SAVE_TEAM_OVERRIDE_MODAL_ID),
      },
   };
}
