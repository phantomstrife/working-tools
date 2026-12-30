import { fontInter, fontMontserrat, fontPlayfairDisplay } from '@admin-web/styles/fonts';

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

const getPrimaryFontFaceToken = (resolvedStack: string): string => {
   return resolvedStack.split(',')[0]?.trim() || resolvedStack;
};

const WEB_FONT_FAMILY_MAP: Readonly<Record<string, { stack: string; primaryToken: string }>> = {
   inter: {
      stack: fontInter.style.fontFamily,
      primaryToken: getPrimaryFontFaceToken(fontInter.style.fontFamily),
   },
   montserrat: {
      stack: fontMontserrat.style.fontFamily,
      primaryToken: getPrimaryFontFaceToken(fontMontserrat.style.fontFamily),
   },
   'playfair display': {
      stack: fontPlayfairDisplay.style.fontFamily,
      primaryToken: getPrimaryFontFaceToken(fontPlayfairDisplay.style.fontFamily),
   },
};

export const FONT_LOAD_SAMPLE_TEXT =
   'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 Tiếng Việt Nguyễn Hồng Đặng Ước Lễ Hội — “•” ₫';

export const ALL_EDITOR_WEB_FONT_TOKENS: readonly string[] = [
   WEB_FONT_FAMILY_MAP.inter.primaryToken,
   WEB_FONT_FAMILY_MAP.montserrat.primaryToken,
   WEB_FONT_FAMILY_MAP['playfair display'].primaryToken,
];

export const resolveRenderedFontFamily = (rawFontFamily: string): string => {
   if (!rawFontFamily) {
      return `${fontInter.style.fontFamily}, Arial, sans-serif`;
   }

   return rawFontFamily
      .split(',')
      .map((part) => {
         const trimmed = part.trim();
         const unquotedKey = trimmed.replace(/^['"]+|['"]+$/g, '').trim().toLowerCase();
         const mapped = WEB_FONT_FAMILY_MAP[unquotedKey];

         return mapped ? mapped.stack : trimmed;
      })
      .join(', ');
};

export const getReferencedWebFontTokens = (rawFontFamily: string): string[] => {
   if (!rawFontFamily) {
      return [WEB_FONT_FAMILY_MAP.inter.primaryToken];
   }

   const tokens: string[] = [];

   for (const part of rawFontFamily.split(',')) {
      const unquotedKey = part.trim().replace(/^['"]+|['"]+$/g, '').trim().toLowerCase();
      const mapped = WEB_FONT_FAMILY_MAP[unquotedKey];
      if (mapped && !tokens.includes(mapped.primaryToken)) {
         tokens.push(mapped.primaryToken);
      }
   }

   return tokens;
};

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

export const GUEST_VARIABLE_CHIPS: readonly Types.GuestVariableChip[] = [
   {
      token: '{{guest_display_name}}',
      labelKey: 'guest_vars.guest_display_name',
      defaultLayerNameKey: 'guest_vars.guest_display_name',
   },
   {
      token: '{{full_name}}',
      labelKey: 'guest_vars.full_name',
      defaultLayerNameKey: 'guest_vars.full_name',
   },
   {
      token: '{{salutation}}',
      labelKey: 'guest_vars.salutation',
      defaultLayerNameKey: 'guest_vars.salutation',
   },
   {
      token: '{{ticket_code}}',
      labelKey: 'guest_vars.ticket_code',
      defaultLayerNameKey: 'guest_vars.ticket_code',
   },
   {
      token: '{{company_name}}',
      labelKey: 'guest_vars.company_name',
      defaultLayerNameKey: 'guest_vars.company_name',
   },
   {
      token: '{{group_name}}',
      labelKey: 'guest_vars.group_name',
      defaultLayerNameKey: 'guest_vars.group_name',
   },
   {
      token: '{{department}}',
      labelKey: 'guest_vars.department',
      defaultLayerNameKey: 'guest_vars.department',
   },
] as const;

export const BATCH_FOLDER_CHIPS: readonly Types.FolderFieldChip[] = [
   {
      token: 'company',
      labelKey: 'batch.folder_tokens.company',
   },
   {
      token: 'group',
      labelKey: 'batch.folder_tokens.group',
   },
   {
      token: 'department',
      labelKey: 'batch.folder_tokens.department',
   },
   {
      token: 'sale_in_charge',
      labelKey: 'batch.folder_tokens.sale_in_charge',
   },
   {
      token: 'salutation',
      labelKey: 'batch.folder_tokens.salutation',
   },
   {
      token: 'accommodation',
      labelKey: 'batch.folder_tokens.accommodation',
   },
] as const;

export const DEFAULT_FOLDER_PATTERN_EXAMPLE = 'company/group/department';
export const DEFAULT_EMPTY_FOLDER_FALLBACK = 'Chua-phan-loai';

export const SNAP_THRESHOLD_CANVAS_PX = 16;
export const THUMBNAIL_MAX_WIDTH = 480;
export const SAMPLE_QR_PAYLOAD = 'SAMPLE-GAME:VIP-001:INVITATION-PREVIEW';
export const SAMPLE_TICKET_CODE = 'VIP-001';
export const JPEG_EXPORT_QUALITY = 0.92;
export const MAX_CARDS_PER_MEMORY_ZIP = 400;
export const MAX_BYTES_PER_ZIP_PART = 3_600_000_000;

export const buildInvitationAssetUrl = (companyId: string, storageKey: string): string => {
   return `/api/invitation-templates/asset?companyId=${encodeURIComponent(companyId)}&key=${encodeURIComponent(storageKey)}`;
};

export const createLayerId = (prefix: 'txt' | 'img' | 'qr'): string => {
   const randomPart =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
         ? crypto.randomUUID().slice(0, 8)
         : Math.random().toString(36).slice(2, 10);

   return `${prefix}_${Date.now().toString(36)}_${randomPart}`;
};

export const getQrLayerTotalHeight = (layer: Types.QrLayer): number => {
   const labelBand = layer.showTicketCode ? Math.round(layer.ticketFontSize * 1.55) : 0;
   return layer.height + labelBand;
};

export const createQrLayer = (params: {
   canvasWidth: number;
   canvasHeight: number;
   name: string;
}): Types.QrLayer => {
   const minDim = Math.min(params.canvasWidth, params.canvasHeight);
   const size = Math.max(160, Math.round(minDim * 0.22));
   const padding = Math.max(14, Math.round(size * 0.06));
   const ticketFontSize = Math.max(18, Math.round(size * 0.085));

   return {
      id: createLayerId('qr'),
      kind: 'qr',
      name: params.name,
      x: Math.round(params.canvasWidth - size - minDim * 0.08),
      y: Math.round(params.canvasHeight - size - ticketFontSize * 1.6 - minDim * 0.08),
      width: size,
      height: size,
      foregroundColor: '#0f172a',
      backgroundColor: '#ffffff',
      backgroundOpacity: 1,
      padding,
      borderRadius: Math.max(12, Math.round(size * 0.05)),
      showTicketCode: true,
      ticketFontSize,
      opacity: 1,
      visible: true,
      locked: false,
   };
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
