import type * as Types from './type';

export const CANVAS_PRESETS: readonly Types.CanvasPreset[] = [
   {
      id: 'a5-landscape',
      labelKey: 'presets.a5_landscape',
      width: 2480,
      height: 1748,
   },
   {
      id: 'a5-portrait',
      labelKey: 'presets.a5_portrait',
      width: 1748,
      height: 2480,
   },
   {
      id: 'a4-landscape',
      labelKey: 'presets.a4_landscape',
      width: 3508,
      height: 2480,
   },
   {
      id: 'a4-portrait',
      labelKey: 'presets.a4_portrait',
      width: 2480,
      height: 3508,
   },
   {
      id: 'fhd-16-9',
      labelKey: 'presets.fhd_16_9',
      width: 1920,
      height: 1080,
   },
   {
      id: 'square-1-1',
      labelKey: 'presets.square_1_1',
      width: 2000,
      height: 2000,
   },
] as const;

export const FONT_FAMILY_OPTIONS: readonly Types.FontOption[] = [
   {
      label: 'Inter / Sans-serif',
      value: 'Inter, Arial, sans-serif',
   },
   {
      label: 'Serif (Georgia / Times)',
      value: 'Georgia, "Times New Roman", serif',
   },
   {
      label: 'Montserrat / Hiện đại',
      value: 'Montserrat, Inter, Arial, sans-serif',
   },
   {
      label: 'Playfair / Trang trọng',
      value: '"Playfair Display", Georgia, serif',
   },
   {
      label: 'Monospace (Mã vé)',
      value: 'ui-monospace, SFMono-Regular, Consolas, monospace',
   },
] as const;

export const FONT_WEIGHT_OPTIONS = [
   { labelKey: 'weights.regular', value: 400 },
   { labelKey: 'weights.medium', value: 500 },
   { labelKey: 'weights.semibold', value: 600 },
   { labelKey: 'weights.bold', value: 700 },
   { labelKey: 'weights.extrabold', value: 800 },
] as const;

export const ZOOM_OPTIONS = [
   { labelKey: 'zoom.fit', value: 0 },
   { labelKey: 'zoom.p25', value: 0.25 },
   { labelKey: 'zoom.p50', value: 0.5 },
   { labelKey: 'zoom.p75', value: 0.75 },
   { labelKey: 'zoom.p100', value: 1 },
] as const;

export const SNAP_THRESHOLD_CANVAS_PX = 16;
export const THUMBNAIL_MAX_WIDTH = 480;

export const buildInvitationAssetUrl = (companyId: string, storageKey: string): string => {
   return `/api/invitation-templates/asset?companyId=${encodeURIComponent(companyId)}&key=${encodeURIComponent(storageKey)}`;
};

export const createLayerId = (prefix: 'txt' | 'img'): string => {
   const randomPart =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
         ? crypto.randomUUID().slice(0, 8)
         : Math.random().toString(36).slice(2, 10);

   return `${prefix}_${Date.now().toString(36)}_${randomPart}`;
};

export const createTextLayer = (params: {
   canvasWidth: number;
   canvasHeight: number;
   name: string;
   text: string;
   yRatio?: number;
   fontSize?: number;
   fontWeight?: number;
   color?: string;
   uppercase?: boolean;
}): Types.TextLayer => {
   const width = Math.round(params.canvasWidth * 0.72);
   const fontSize = params.fontSize ?? Math.max(36, Math.round(params.canvasWidth * 0.032));
   const x = Math.round((params.canvasWidth - width) / 2);
   const y = Math.round(params.canvasHeight * (params.yRatio ?? 0.42));

   return {
      id: createLayerId('txt'),
      kind: 'text',
      name: params.name,
      text: params.text,
      x,
      y,
      width,
      fontFamily: FONT_FAMILY_OPTIONS[0].value,
      fontSize,
      fontWeight: params.fontWeight ?? 700,
      italic: false,
      uppercase: Boolean(params.uppercase),
      textAlign: 'center',
      color: params.color ?? '#0f172a',
      lineHeight: 1.35,
      letterSpacing: 0,
      backgroundColor: '#ffffff',
      backgroundOpacity: 0,
      padding: 20,
      borderRadius: 16,
      shadow: false,
      opacity: 1,
      visible: true,
      locked: false,
   };
};

export const createStarterDraft = (params: {
   defaultName: string;
   headingText: string;
   event?: AdminWeb.Database.Event | null;
}): Types.DraftTemplate => {
   const preset = CANVAS_PRESETS[0];
   const layers: Types.Layer[] = [
      createTextLayer({
         canvasWidth: preset.width,
         canvasHeight: preset.height,
         name: 'Tiêu đề thiệp mời',
         text: params.headingText,
         yRatio: 0.2,
         fontSize: 92,
         fontWeight: 800,
         color: '#b45309',
         uppercase: true,
      }),
   ];

   if (params.event) {
      layers.push(
         createTextLayer({
            canvasWidth: preset.width,
            canvasHeight: preset.height,
            name: 'Tên sự kiện',
            text: params.event.name,
            yRatio: 0.36,
            fontSize: 68,
            fontWeight: 700,
            color: '#0f172a',
         }),
      );

      const metaLines: string[] = [];
      if (params.event.start_time) {
         metaLines.push(
            `Thời gian: ${new Date(params.event.start_time).toLocaleString('vi-VN', {
               timeZone: 'Asia/Ho_Chi_Minh',
            })}`,
         );
      }
      if (params.event.location_name) {
         metaLines.push(`Địa điểm: ${params.event.location_name}`);
      }
      if (params.event.location_address) {
         metaLines.push(params.event.location_address);
      }

      if (metaLines.length > 0) {
         layers.push(
            createTextLayer({
               canvasWidth: preset.width,
               canvasHeight: preset.height,
               name: 'Thời gian & Địa điểm',
               text: metaLines.join('\n'),
               yRatio: 0.56,
               fontSize: 42,
               fontWeight: 500,
               color: '#334155',
            }),
         );
      }
   }

   return {
      id: '',
      name: params.defaultName,
      width: preset.width,
      height: preset.height,
      backgroundColor: '#fffdf7',
      backgroundImageKey: null,
      backgroundFit: 'cover',
      layers,
      thumbnailKey: null,
   };
};
