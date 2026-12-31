export const MIN_STAGE_DIMENSION = 1;
export const MAX_STAGE_DIMENSION = 32768;

export const RESOLUTION_PRESET_IDS = [
   'theme_default',
   'fhd_16_9',
   'wxga_1280_768',
   'wuxga_16_10',
   'led_72_26',
   'ultrawide_21_9',
   'superwide_32_9',
   'standard_4_3',
   'portrait_9_16',
   'portrait_1_2',
   'square_1_1',
   'custom',
] as const;

export const FIT_MODE_OPTIONS = ['contain', 'stretch'] as const;

export const QR_CHECK_IN_MODES = ['AUTO_CONFIRM', 'MANUAL_CONFIRM'] as const;

export const DEFAULT_QR_CHECK_IN_MODE: AdminWeb.Features.GameLuckyDraw.QrCheckInMode = 'MANUAL_CONFIRM';

export const isQrCheckInMode = (
   value: unknown,
): value is AdminWeb.Features.GameLuckyDraw.QrCheckInMode => {
   return value === 'AUTO_CONFIRM' || value === 'MANUAL_CONFIRM';
};

export const resolveLuckyDrawQrCheckInMode = (
   rawConfig: unknown,
): AdminWeb.Features.GameLuckyDraw.QrCheckInMode => {
   if (typeof rawConfig === 'object' && rawConfig !== null && !Array.isArray(rawConfig)) {
      const candidate = (rawConfig as Record<string, unknown>).qrCheckInMode;

      if (isQrCheckInMode(candidate)) {
         return candidate;
      }
   }

   return DEFAULT_QR_CHECK_IN_MODE;
};

export const THEME_DISPLAY_DEFAULTS: Record<
   AdminWeb.Features.GameLuckyDraw.ThemeName,
   {
      width: number;
      height: number;
      fitMode: AdminWeb.Features.GameLuckyDraw.FitMode;
      backgroundImageUrl: string;
   }
> = {
   'theme-02': {
      width: 1080,
      height: 2160,
      fitMode: 'contain',
      backgroundImageUrl: '/assets/images/background.jpg',
   },
   'theme-03': {
      width: 7200,
      height: 2600,
      fitMode: 'contain',
      backgroundImageUrl: '/assets/images/lucky-draw-theme-03-background.jpeg',
   },
};

export const LEGACY_THEME_04_DEFAULT = {
   theme: 'theme-03',
   preset: 'wxga_1280_768',
   width: 1280,
   height: 768,
   fitMode: 'contain',
   backgroundImageUrl: '/assets/images/lucky-draw-theme-04-background.jpeg',
} as const;

export const FIXED_PRESET_DIMENSIONS: Record<
   Exclude<AdminWeb.Features.GameLuckyDraw.ResolutionPresetId, 'theme_default' | 'custom'>,
   { width: number; height: number }
> = {
   fhd_16_9: { width: 1920, height: 1080 },
   wxga_1280_768: { width: 1280, height: 768 },
   wuxga_16_10: { width: 1920, height: 1200 },
   led_72_26: { width: 7200, height: 2600 },
   ultrawide_21_9: { width: 2560, height: 1080 },
   superwide_32_9: { width: 3840, height: 1080 },
   standard_4_3: { width: 1600, height: 1200 },
   portrait_9_16: { width: 1080, height: 1920 },
   portrait_1_2: { width: 1080, height: 2160 },
   square_1_1: { width: 1080, height: 1080 },
};

export interface ResolvedLuckyDrawDisplay {
   theme: AdminWeb.Features.GameLuckyDraw.ThemeName;
   isLegacyTheme04: boolean;
   preset: AdminWeb.Features.GameLuckyDraw.ResolutionPresetId;
   width: number;
   height: number;
   fitMode: AdminWeb.Features.GameLuckyDraw.FitMode;
   customBackgroundImageUrl: string | null;
   defaultBackgroundImageUrl: string;
   effectiveBackgroundImageUrl: string;
}

export const isResolutionPresetId = (
   value: unknown,
): value is AdminWeb.Features.GameLuckyDraw.ResolutionPresetId => {
   return typeof value === 'string' && (RESOLUTION_PRESET_IDS as readonly string[]).includes(value);
};

export const isFitMode = (value: unknown): value is AdminWeb.Features.GameLuckyDraw.FitMode => {
   return value === 'contain' || value === 'stretch';
};

export const clampStageDimension = (value: unknown, fallback: number): number => {
   const parsed = typeof value === 'number' ? value : Number(value);

   if (!Number.isFinite(parsed)) {
      return fallback;
   }

   const rounded = Math.round(parsed);

   if (rounded < MIN_STAGE_DIMENSION) {
      return MIN_STAGE_DIMENSION;
   }

   if (rounded > MAX_STAGE_DIMENSION) {
      return MAX_STAGE_DIMENSION;
   }

   return rounded;
};

export const resolvePresetDimensions = (params: {
   preset: AdminWeb.Features.GameLuckyDraw.ResolutionPresetId;
   theme: AdminWeb.Features.GameLuckyDraw.ThemeName;
   customWidth?: unknown;
   customHeight?: unknown;
}): { width: number; height: number } => {
   const themeDefault = THEME_DISPLAY_DEFAULTS[params.theme];

   if (params.preset === 'theme_default') {
      return {
         width: themeDefault.width,
         height: themeDefault.height,
      };
   }

   if (params.preset === 'custom') {
      return {
         width: clampStageDimension(params.customWidth, themeDefault.width),
         height: clampStageDimension(params.customHeight, themeDefault.height),
      };
   }

   return FIXED_PRESET_DIMENSIONS[params.preset];
};

export const resolveLuckyDrawDisplayConfig = (rawConfig: unknown): ResolvedLuckyDrawDisplay => {
   const configObj =
      typeof rawConfig === 'object' && rawConfig !== null && !Array.isArray(rawConfig)
         ? (rawConfig as Record<string, unknown>)
         : {};

   const rawTheme = configObj.theme;
   const isLegacyTheme04 = rawTheme === 'theme-04';
   const theme: AdminWeb.Features.GameLuckyDraw.ThemeName =
      rawTheme === 'theme-03' || isLegacyTheme04 ? 'theme-03' : 'theme-02';

   const defaultBackgroundImageUrl = isLegacyTheme04
      ? LEGACY_THEME_04_DEFAULT.backgroundImageUrl
      : THEME_DISPLAY_DEFAULTS[theme].backgroundImageUrl;

   const rawBackground =
      typeof configObj.backgroundImageUrl === 'string' ? configObj.backgroundImageUrl.trim() : '';
   const customBackgroundImageUrl = rawBackground.length > 0 ? rawBackground : null;

   const rawResolution =
      typeof configObj.resolution === 'object' &&
      configObj.resolution !== null &&
      !Array.isArray(configObj.resolution)
         ? (configObj.resolution as Record<string, unknown>)
         : null;

   const defaultPreset: AdminWeb.Features.GameLuckyDraw.ResolutionPresetId = isLegacyTheme04
      ? LEGACY_THEME_04_DEFAULT.preset
      : 'theme_default';

   const preset = isResolutionPresetId(rawResolution?.preset) ? rawResolution.preset : defaultPreset;
   const fitMode = isFitMode(rawResolution?.fitMode)
      ? rawResolution.fitMode
      : THEME_DISPLAY_DEFAULTS[theme].fitMode;

   const dimensions = resolvePresetDimensions({
      preset,
      theme,
      customWidth: rawResolution?.width,
      customHeight: rawResolution?.height,
   });

   return {
      theme,
      isLegacyTheme04,
      preset,
      width: dimensions.width,
      height: dimensions.height,
      fitMode,
      customBackgroundImageUrl,
      defaultBackgroundImageUrl,
      effectiveBackgroundImageUrl: customBackgroundImageUrl ?? defaultBackgroundImageUrl,
   };
};

export const applyLuckyDrawDisplayOverride = (
   baseDisplay: ResolvedLuckyDrawDisplay,
   override: AdminWeb.Features.GameLuckyDraw.DisplayOverride | null,
): ResolvedLuckyDrawDisplay => {
   if (!override) {
      return baseDisplay;
   }

   const dimensions = resolvePresetDimensions({
      preset: override.preset,
      theme: baseDisplay.theme,
      customWidth: override.width,
      customHeight: override.height,
   });

   return {
      ...baseDisplay,
      preset: override.preset,
      width: dimensions.width,
      height: dimensions.height,
      fitMode: override.fitMode,
   };
};
