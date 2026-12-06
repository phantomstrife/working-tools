import { useMemo, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';

import { useStoreModal } from '@admin-web/components/modal';
import {
   ACTIVE_MASTER_OPTION_CATEGORIES,
   COLOR_SWATCHES,
   getLocalizedLabel,
   toSnakeCase,
} from '@admin-web/constants/marketing-workflow';
import { useDeepState } from '@admin-web/hooks/deep-state';
import { useTranslate } from '@admin-web/locale';
import { useServicesMasterOptionDelete } from '@admin-web/services/master-option/delete';
import { useServicesMasterOptionReorder } from '@admin-web/services/master-option/reorder';
import { useServicesMasterOptionSave } from '@admin-web/services/master-option/save';

import { DELETE_OPTION_MODAL_ID, masterOptionSchema, SAVE_OPTION_MODAL_ID } from './constants';

import type * as Types from './type';

export function useLogic(properties: Types.Properties) {
   const { options } = properties;
   const router = useRouter();
   const modalActions = useStoreModal((store) => store.actions);
   const [isPending, startTransition] = useTransition();

   const { translate, locale } = useTranslate({
      prefix: 'features.admin.master_options',
   });

   const { translate: translateRoot } = useTranslate({
      prefix: '',
   });

   const [state, setState] = useDeepState<Types.State>({
      selectedCategory: 'content_format',
      editingOption: null,
      deletingOption: null,
   });

   const form = useForm<Types.FormValues>({
      resolver: zodResolver(masterOptionSchema),
      defaultValues: {
         code: '',
         labelEn: '',
         labelVi: '',
         color: '#0036e5',
         orderIndex: 0,
         isActive: true,
      },
      mode: 'onChange',
   });

   const watchedValues = useWatch({
      control: form.control,
   });

   const countByCategory = useMemo(() => {
      const map: Record<string, number> = {};
      for (const cat of ACTIVE_MASTER_OPTION_CATEGORIES) {
         map[cat] = 0;
      }
      for (const opt of options) {
         if (opt.category in map) {
            map[opt.category] = (map[opt.category] ?? 0) + 1;
         }
      }
      return map;
   }, [options]);

   const categoryOptions = useMemo(() => {
      return options
         .filter((opt) => opt.category === state.selectedCategory)
         .sort((a, b) => a.order_index - b.order_index);
   }, [options, state.selectedCategory]);

   const openCreateModal = () => {
      setState({ editingOption: null });
      form.reset({
         code: '',
         labelEn: '',
         labelVi: '',
         color: COLOR_SWATCHES[1],
         orderIndex: categoryOptions.length,
         isActive: true,
      });
      modalActions.openModal(SAVE_OPTION_MODAL_ID);
   };

   const openEditModal = (option: Types.MasterOption) => {
      setState({ editingOption: option });
      form.reset({
         code: option.code,
         labelEn: option.label_i18n.en ?? '',
         labelVi: option.label_i18n.vi ?? '',
         color: option.color || COLOR_SWATCHES[0],
         orderIndex: option.order_index,
         isActive: option.is_active,
      });
      modalActions.openModal(SAVE_OPTION_MODAL_ID);
   };

   const handleLabelEnChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      if (state.editingOption || form.formState.dirtyFields.code) {
         return;
      }
      const generated = toSnakeCase(event.target.value);
      if (generated) {
         form.setValue('code', generated, { shouldValidate: true, shouldDirty: false });
      }
   };

   const onSubmitOption = form.handleSubmit((values) => {
      startTransition(async () => {
         const response = await useServicesMasterOptionSave({
            id: state.editingOption?.id,
            category: state.selectedCategory,
            code: values.code,
            labelI18n: {
               en: values.labelEn,
               vi: values.labelVi,
            },
            color: values.color || null,
            orderIndex: values.orderIndex,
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
         modalActions.closeModal(SAVE_OPTION_MODAL_ID);
         router.refresh();
      });
   });

   const handleReorder = (option: Types.MasterOption, direction: 'up' | 'down') => {
      startTransition(async () => {
         const response = await useServicesMasterOptionReorder({
            category: option.category,
            id: option.id,
            direction,
         });

         if (response.error) {
            toast.error(translateRoot(response.message));
            return;
         }

         toast.success(translate('toast.reordered'));
         router.refresh();
      });
   };

   const handleToggleActive = (option: Types.MasterOption) => {
      startTransition(async () => {
         const response = await useServicesMasterOptionSave({
            id: option.id,
            category: option.category,
            code: option.code,
            labelI18n: option.label_i18n,
            color: option.color,
            orderIndex: option.order_index,
            isActive: !option.is_active,
         });

         if (response.error) {
            toast.error(translateRoot(response.message));
            return;
         }

         toast.success(translate('toast.toggled'));
         router.refresh();
      });
   };

   const openDeleteModal = (option: Types.MasterOption) => {
      setState({ deletingOption: option });
      modalActions.openModal(DELETE_OPTION_MODAL_ID);
   };

   const handleConfirmDelete = () => {
      const target = state.deletingOption;
      if (!target) {
         return;
      }

      startTransition(async () => {
         const response = await useServicesMasterOptionDelete({ id: target.id });

         if (response.error) {
            const msg = response.message.startsWith('services.')
               ? translateRoot(response.message)
               : response.message;
            toast.error(msg);
            modalActions.closeModal(DELETE_OPTION_MODAL_ID);
            return;
         }

         toast.success(translate('toast.deleted'));
         modalActions.closeModal(DELETE_OPTION_MODAL_ID);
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
         locale,
         categories: ACTIVE_MASTER_OPTION_CATEGORIES,
         swatches: COLOR_SWATCHES,
         countByCategory,
         categoryOptions,
         watchedValues,
         errors: form.formState.errors,
      },
      func: {
         translate,
         translateRoot,
         getLocalizedLabel,
         setState,
         register: form.register,
         setColor: (hex: string) => form.setValue('color', hex, { shouldDirty: true }),
         handleLabelEnChange,
         openCreateModal,
         openEditModal,
         onSubmitOption,
         handleReorder,
         handleToggleActive,
         openDeleteModal,
         handleConfirmDelete,
         resolveFieldError,
         closeSaveModal: () => modalActions.closeModal(SAVE_OPTION_MODAL_ID),
      },
   };
}
