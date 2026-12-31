import { useEffect, useRef, useState, useTransition } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';

import {
   resolveLuckyDrawDisplayConfig,
   resolveLuckyDrawQrCheckInMode,
   resolvePresetDimensions,
   THEME_DISPLAY_DEFAULTS,
} from '@admin-web/features/game-lucky-draw/game-interface/constants';
import { useTranslate } from '@admin-web/locale';
import { useServicesGameCreate } from '@admin-web/services/game/create';

import {
   GAME_STATUS_OPTIONS,
   GAME_TYPE_OPTIONS,
   LUCKY_DRAW_FIT_MODE_OPTIONS,
   LUCKY_DRAW_QR_CHECK_IN_MODE_OPTIONS,
   LUCKY_DRAW_RESOLUTION_PRESET_OPTIONS,
   LUCKY_DRAW_THEME_OPTIONS,
   schema,
} from './constants';

import type * as Types from './type';

const getInitialValues = (game?: Types.Game | null, defaultEventId?: string): Types.FormValues => {
   const display = resolveLuckyDrawDisplayConfig(game?.config);
   const qrCheckInMode = resolveLuckyDrawQrCheckInMode(game?.config);
   const initialBackgroundUrl =
      display.customBackgroundImageUrl ??
      (display.isLegacyTheme04 ? display.defaultBackgroundImageUrl : '');

   return {
      event_id: game?.event_id ?? defaultEventId ?? '',
      name: game?.name ?? '',
      game_type: game?.game_type ?? 'LUCKY_DRAW',
      status: game?.status ?? 'READY',
      qr_check_in_mode: qrCheckInMode,
      theme: display.theme,
      resolution_preset: display.preset,
      resolution_width: display.width,
      resolution_height: display.height,
      fit_mode: display.fitMode,
      background_image_url: initialBackgroundUrl,
      description: game?.description ?? '',
   };
};

export function useLogic(properties: Types.Properties) {
   const { events, defaultEventId, game = null, onSuccess, onCancel } = properties;

   const mode: Types.Mode = game ? 'edit' : 'create';
   const [isPending, startTransition] = useTransition();
   const [isUploadingBg, setIsUploadingBg] = useState(false);
   const fileInputRef = useRef<HTMLInputElement | null>(null);

   const { translate } = useTranslate({
      prefix: 'features.event.game_form',
   });

   const { translate: translateRoot } = useTranslate({
      prefix: '',
   });

   const { control, formState, register, setValue, handleSubmit, reset } = useForm<Types.FormValues>({
      resolver: zodResolver(schema),
      defaultValues: getInitialValues(game, defaultEventId || events[0]?.id),
      mode: 'onChange',
   });

   const selectedEventId = useWatch({
      control,
      name: 'event_id',
   });

   const selectedGameType = useWatch({
      control,
      name: 'game_type',
   });

   const selectedTheme = useWatch({
      control,
      name: 'theme',
   });

   const selectedPreset = useWatch({
      control,
      name: 'resolution_preset',
   });

   const backgroundImageUrl = useWatch({
      control,
      name: 'background_image_url',
   });

   useEffect(() => {
      reset(getInitialValues(game, defaultEventId || events[0]?.id));
   }, [defaultEventId, events, game, reset]);

   const handleThemeChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
      const nextTheme = event.target.value as Types.ThemeName;

      if (selectedPreset === 'theme_default') {
         const nextDimensions = resolvePresetDimensions({
            preset: 'theme_default',
            theme: nextTheme,
         });
         setValue('resolution_width', nextDimensions.width, { shouldDirty: true, shouldValidate: true });
         setValue('resolution_height', nextDimensions.height, { shouldDirty: true, shouldValidate: true });
      }
   };

   const handlePresetChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
      const nextPreset = event.target.value as Types.ResolutionPresetId;

      if (nextPreset !== 'custom') {
         const nextDimensions = resolvePresetDimensions({
            preset: nextPreset,
            theme: selectedTheme || 'theme-02',
         });
         setValue('resolution_width', nextDimensions.width, { shouldDirty: true, shouldValidate: true });
         setValue('resolution_height', nextDimensions.height, { shouldDirty: true, shouldValidate: true });
      }
   };

   const handleWidthChange = () => {
      if (selectedPreset !== 'custom') {
         setValue('resolution_preset', 'custom', { shouldDirty: true, shouldValidate: true });
      }
   };

   const handleHeightChange = () => {
      if (selectedPreset !== 'custom') {
         setValue('resolution_preset', 'custom', { shouldDirty: true, shouldValidate: true });
      }
   };

   const handleTriggerFilePicker = () => {
      fileInputRef.current?.click();
   };

   const handleUploadBackground = async (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      event.target.value = '';

      if (!file) {
         return;
      }

      const matchedEvent = events.find((item) => item.id === selectedEventId);
      const companyId = matchedEvent?.company_id ?? '';

      if (!companyId) {
         toast.error(translate('toast.select_event_before_upload'));
         return;
      }

      setIsUploadingBg(true);

      try {
         const formData = new FormData();
         formData.append('companyId', companyId);
         formData.append('file', file);

         const response = await fetch('/api/game-lucky-draw/background-upload', {
            method: 'POST',
            body: formData,
         });

         const payload = (await response.json()) as {
            error?: boolean;
            message?: string;
            data?: { url?: string };
         };

         if (!response.ok || payload.error || !payload.data?.url) {
            const rawMessage = payload.message || 'services.invitation_template.upload_failed';
            const localized = rawMessage.startsWith('services.') ? translateRoot(rawMessage) : rawMessage;
            toast.error(localized);
            return;
         }

         setValue('background_image_url', payload.data.url, {
            shouldDirty: true,
            shouldValidate: true,
         });
         toast.success(translate('toast.upload_bg_success'));
      } catch {
         toast.error(translateRoot('services.invitation_template.upload_failed'));
      } finally {
         setIsUploadingBg(false);
      }
   };

   const handleClearBackground = () => {
      setValue('background_image_url', '', {
         shouldDirty: true,
         shouldValidate: true,
      });
   };

   const trimmedBackgroundUrl = (backgroundImageUrl ?? '').trim();
   const hasCustomBackground = trimmedBackgroundUrl.length > 0;
   const defaultThemeBackground = THEME_DISPLAY_DEFAULTS[selectedTheme || 'theme-02'].backgroundImageUrl;
   const previewBackgroundUrl = hasCustomBackground ? trimmedBackgroundUrl : defaultThemeBackground;
   const themeDefaultDimensions = THEME_DISPLAY_DEFAULTS[selectedTheme || 'theme-02'];

   const onSubmit = handleSubmit((values) => {
      startTransition(async () => {
         const isLuckyDraw = values.game_type === 'LUCKY_DRAW';

         const saveResult = await useServicesGameCreate({
            id: game?.id,
            eventId: values.event_id,
            name: values.name,
            game_type: values.game_type,
            status: values.status,
            qrCheckInMode: isLuckyDraw ? values.qr_check_in_mode : undefined,
            theme: isLuckyDraw ? values.theme : undefined,
            resolution: isLuckyDraw
               ? {
                    preset: values.resolution_preset,
                    width: values.resolution_width,
                    height: values.resolution_height,
                    fitMode: values.fit_mode,
                 }
               : undefined,
            backgroundImageUrl: isLuckyDraw ? values.background_image_url?.trim() || null : undefined,
            description: values.description || null,
         });

         if (saveResult.error) {
            const localizedError = saveResult.message.startsWith('services.')
               ? translateRoot(saveResult.message)
               : saveResult.message;

            toast.error(localizedError);
            return;
         }

         toast.success(translate(`toast.${mode}_success`));
         reset(getInitialValues(saveResult.data.game, defaultEventId || events[0]?.id));
         onSuccess?.(saveResult.data.game);
      });
   });

   return {
      fileInputRef,
      param: {
         mode,
         events,
         isPending,
         isUploadingBg,
         isLuckyDraw: selectedGameType === 'LUCKY_DRAW',
         isSubmitDisabled:
            isPending || isUploadingBg || events.length === 0 || (mode === 'edit' && !formState.isDirty),
         errors: formState.errors,
         gameTypeOptions: GAME_TYPE_OPTIONS,
         statusOptions: GAME_STATUS_OPTIONS,
         qrCheckInModeOptions: LUCKY_DRAW_QR_CHECK_IN_MODE_OPTIONS,
         themeOptions: LUCKY_DRAW_THEME_OPTIONS,
         resolutionPresetOptions: LUCKY_DRAW_RESOLUTION_PRESET_OPTIONS,
         fitModeOptions: LUCKY_DRAW_FIT_MODE_OPTIONS,
         themeDefaultLabel: `${themeDefaultDimensions.width} × ${themeDefaultDimensions.height}`,
         hasCustomBackground,
         previewBackgroundUrl,
      },
      func: {
         translate,
         register,
         handleThemeChange,
         handlePresetChange,
         handleWidthChange,
         handleHeightChange,
         handleTriggerFilePicker,
         handleUploadBackground,
         handleClearBackground,
         onSubmit,
         onCancel,
      },
   };
}
