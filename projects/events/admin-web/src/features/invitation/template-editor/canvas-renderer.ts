import QRCode from 'qrcode';

import {
   ALL_EDITOR_WEB_FONT_TOKENS,
   buildInvitationAssetUrl,
   FONT_FAMILY_OPTIONS,
   FONT_LOAD_SAMPLE_TEXT,
   getQrLayerTotalHeight,
   getReferencedWebFontTokens,
   JPEG_EXPORT_QUALITY,
   resolveRenderedFontFamily,
   SAMPLE_QR_PAYLOAD,
   SAMPLE_TICKET_CODE,
   THUMBNAIL_MAX_WIDTH,
} from './constants';

import type * as Types from './type';

const GUEST_TOKEN_REGEX = /\{\{\s*([a-z_]+)\s*\}\}/gi;

export const hasGuestVariables = (rawText: string): boolean => {
   return /\{\{\s*[a-z_]+\s*\}\}/i.test(rawText);
};

export const interpolateGuestText = (
   rawText: string,
   attendant?: Types.AttendantCard | null,
): string => {
   if (!attendant || !hasGuestVariables(rawText)) {
      return rawText;
   }

   const salutation = attendant.salutation?.trim() || '';
   const fullName = attendant.full_name?.trim() || '';
   const guestDisplayName = [salutation, fullName].filter(Boolean).join(' ');
   const repName = attendant.representative?.trim()
      ? [attendant.representative_salutation?.trim(), attendant.representative.trim()].filter(Boolean).join(' ')
      : guestDisplayName;

   const lookup: Record<string, string> = {
      guest_display_name: guestDisplayName,
      full_name: fullName,
      salutation,
      ticket_code: attendant.ticket_code?.trim() || '',
      company: attendant.company_name?.trim() || '',
      company_name: attendant.company_name?.trim() || '',
      group: attendant.group_name?.trim() || '',
      group_name: attendant.group_name?.trim() || '',
      department: attendant.department?.trim() || '',
      sale_in_charge: attendant.sale_in_charge?.trim() || '',
      phone: attendant.phone?.trim() || '',
      email: attendant.email?.trim() || '',
      representative: repName,
   };

   const replaced = rawText.replace(GUEST_TOKEN_REGEX, (fullMatch, rawKey: string) => {
      const key = rawKey.toLowerCase();
      if (!(key in lookup)) {
         return fullMatch;
      }

      return lookup[key];
   });

   return replaced
      .split('\n')
      .map((line) => line.replace(/ {2,}/g, ' ').trim())
      .join('\n');
};

export const buildQrSvgDataUrl = (payload: string, foregroundColor = '#0f172a'): string => {
   const safePayload = payload.trim() || SAMPLE_QR_PAYLOAD;
   const qr = QRCode.create(safePayload, {
      errorCorrectionLevel: 'M',
   });
   const size = qr.modules.size;
   const data = qr.modules.data;
   const segments: string[] = [];

   for (let row = 0; row < size; row += 1) {
      let runStart = -1;
      for (let col = 0; col <= size; col += 1) {
         const isDark = col < size && data[row * size + col] === 1;
         if (isDark && runStart === -1) {
            runStart = col;
         } else if (!isDark && runStart !== -1) {
            segments.push(`M${runStart} ${row}h${col - runStart}v1h-${col - runStart}z`);
            runStart = -1;
         }
      }
   }

   const safeColor = foregroundColor.replace(/[^#a-zA-Z0-9(),.% ]/g, '') || '#0f172a';
   const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges"><path fill="${safeColor}" d="${segments.join('')}"/></svg>`;

   return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

const loadHtmlImage = (src: string): Promise<HTMLImageElement> => {
   return new Promise((resolve, reject) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error(`Failed to load image: ${src}`));
      img.src = src;
   });
};

const hexToRgba = (hex: string, opacity: number): string => {
   const clean = hex.replace('#', '').trim();
   const normalized =
      clean.length === 3
         ? clean
              .split('')
              .map((ch) => ch + ch)
              .join('')
         : clean.padEnd(6, '0').slice(0, 6);

   const r = parseInt(normalized.slice(0, 2), 16) || 0;
   const g = parseInt(normalized.slice(2, 4), 16) || 0;
   const b = parseInt(normalized.slice(4, 6), 16) || 0;
   const a = Math.max(0, Math.min(1, opacity));

   return `rgba(${r}, ${g}, ${b}, ${a})`;
};

const buildRoundedRectPath = (
   ctx: CanvasRenderingContext2D,
   x: number,
   y: number,
   width: number,
   height: number,
   radius: number,
) => {
   const safeRadius = Math.max(0, Math.min(radius, width / 2, height / 2));
   ctx.beginPath();
   ctx.roundRect(x, y, width, height, safeRadius);
};

const drawFittedImage = (
   ctx: CanvasRenderingContext2D,
   img: HTMLImageElement,
   boxX: number,
   boxY: number,
   boxW: number,
   boxH: number,
   fit: Types.ImageFit,
) => {
   const srcW = img.naturalWidth || img.width || 1;
   const srcH = img.naturalHeight || img.height || 1;

   if (boxW <= 0 || boxH <= 0) {
      return;
   }

   if (fit === 'contain') {
      const scale = Math.min(boxW / srcW, boxH / srcH);
      const drawW = srcW * scale;
      const drawH = srcH * scale;
      const drawX = boxX + (boxW - drawW) / 2;
      const drawY = boxY + (boxH - drawH) / 2;
      ctx.drawImage(img, drawX, drawY, drawW, drawH);
      return;
   }

   const scale = Math.max(boxW / srcW, boxH / srcH);
   const cropW = boxW / scale;
   const cropH = boxH / scale;
   const cropX = (srcW - cropW) / 2;
   const cropY = (srcH - cropH) / 2;

   ctx.drawImage(img, cropX, cropY, cropW, cropH, boxX, boxY, boxW, boxH);
};

const wrapTextLines = (ctx: CanvasRenderingContext2D, rawText: string, maxWidth: number): string[] => {
   const paragraphs = rawText.replace(/\r\n/g, '\n').split('\n');
   const lines: string[] = [];
   const effectiveMax = Math.max(20, maxWidth);

   for (const paragraph of paragraphs) {
      if (!paragraph) {
         lines.push('');
         continue;
      }

      const words = paragraph.split(/(\s+)/);
      let currentLine = '';

      for (const token of words) {
         if (!token) {
            continue;
         }

         const candidate = currentLine + token;
         if (!currentLine.trim() && /^\s+$/.test(token)) {
            continue;
         }

         if (ctx.measureText(candidate).width <= effectiveMax) {
            currentLine = candidate;
            continue;
         }

         if (currentLine.trim()) {
            lines.push(currentLine.trimEnd());
            currentLine = token.trimStart();
         } else {
            currentLine = token;
         }

         while (currentLine && ctx.measureText(currentLine).width > effectiveMax && currentLine.length > 1) {
            let splitAt = currentLine.length - 1;
            while (splitAt > 1 && ctx.measureText(currentLine.slice(0, splitAt)).width > effectiveMax) {
               splitAt -= 1;
            }
            lines.push(currentLine.slice(0, splitAt));
            currentLine = currentLine.slice(splitAt);
         }
      }

      if (currentLine) {
         lines.push(currentLine.trimEnd());
      }
   }

   return lines.length > 0 ? lines : [''];
};

export const preloadInvitationEditorFonts = async (): Promise<void> => {
   if (typeof document === 'undefined' || !document.fonts || typeof document.fonts.load !== 'function') {
      return;
   }

   const specs: string[] = [];

   for (const token of ALL_EDITOR_WEB_FONT_TOKENS) {
      specs.push(`400 48px ${token}`);
      specs.push(`italic 400 48px ${token}`);
   }

   await Promise.all(
      specs.map((spec) => document.fonts.load(spec, FONT_LOAD_SAMPLE_TEXT).catch(() => undefined)),
   );
};

export const ensureDraftFontsLoaded = async (draft: Types.DraftTemplate): Promise<void> => {
   if (typeof document === 'undefined' || !document.fonts) {
      return;
   }

   if (typeof document.fonts.load === 'function') {
      const loadTasks: Array<Promise<unknown>> = [];
      const seenSpecs = new Set<string>();

      for (const layer of draft.layers) {
         if (!layer.visible || layer.kind !== 'text') {
            continue;
         }

         const stylePrefix = layer.italic ? 'italic ' : '';
         const weight = layer.fontWeight || 400;
         const sampleText = `${FONT_LOAD_SAMPLE_TEXT} ${layer.text}`;

         for (const token of getReferencedWebFontTokens(layer.fontFamily)) {
            const spec = `${stylePrefix}${weight} 48px ${token}`;
            const dedupeKey = `${spec}::${layer.text}`;
            if (seenSpecs.has(dedupeKey)) {
               continue;
            }
            seenSpecs.add(dedupeKey);
            loadTasks.push(document.fonts.load(spec, sampleText).catch(() => undefined));
         }
      }

      if (loadTasks.length > 0) {
         await Promise.all(loadTasks);
      }
   }

   if (document.fonts.ready) {
      await document.fonts.ready.catch(() => undefined);
   }
};

const drawTextLayerOnCanvas = (
   ctx: CanvasRenderingContext2D,
   layer: Types.TextLayer,
   attendant?: Types.AttendantCard | null,
) => {
   ctx.save();
   ctx.globalAlpha = Math.max(0, Math.min(1, layer.opacity));

   const stylePrefix = layer.italic ? 'italic ' : '';
   const resolvedFontFamily = resolveRenderedFontFamily(layer.fontFamily);
   ctx.font = `${stylePrefix}${layer.fontWeight} ${layer.fontSize}px ${resolvedFontFamily}`;
   ctx.textBaseline = 'top';

   const ctxWithSpacing = ctx as CanvasRenderingContext2D & { letterSpacing?: string };
   if (typeof ctxWithSpacing.letterSpacing !== 'undefined') {
      ctxWithSpacing.letterSpacing = `${layer.letterSpacing}px`;
   }

   const resolvedText = interpolateGuestText(layer.text, attendant);
   const displayContent = layer.uppercase ? resolvedText.toUpperCase() : resolvedText;
   const pad = Math.max(0, layer.padding);
   const innerWidth = Math.max(24, layer.width - pad * 2);
   const wrappedLines = wrapTextLines(ctx, displayContent, innerWidth);
   const lineAdvance = layer.fontSize * layer.lineHeight;
   const boxHeight = Math.max(layer.fontSize + pad * 2, wrappedLines.length * lineAdvance + pad * 2);

   if (layer.backgroundOpacity > 0) {
      ctx.save();
      buildRoundedRectPath(ctx, layer.x, layer.y, layer.width, boxHeight, layer.borderRadius);
      ctx.fillStyle = hexToRgba(layer.backgroundColor || '#ffffff', layer.backgroundOpacity);
      ctx.fill();
      ctx.restore();
   }

   if (layer.shadow) {
      ctx.shadowColor = 'rgba(0, 0, 0, 0.48)';
      ctx.shadowBlur = Math.max(6, Math.round(layer.fontSize * 0.18));
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = Math.max(2, Math.round(layer.fontSize * 0.06));
   }

   ctx.fillStyle = layer.color || '#0f172a';

   let anchorX = layer.x + pad;
   if (layer.textAlign === 'center') {
      ctx.textAlign = 'center';
      anchorX = layer.x + layer.width / 2;
   } else if (layer.textAlign === 'right') {
      ctx.textAlign = 'right';
      anchorX = layer.x + layer.width - pad;
   } else {
      ctx.textAlign = 'left';
   }

   const verticalNudge = (lineAdvance - layer.fontSize) / 2;
   wrappedLines.forEach((line, index) => {
      const lineY = layer.y + pad + index * lineAdvance + verticalNudge;
      ctx.fillText(line, anchorX, lineY);
   });

   ctx.restore();
};

const drawQrLayerOnCanvas = (
   ctx: CanvasRenderingContext2D,
   layer: Types.QrLayer,
   attendant?: Types.AttendantCard | null,
) => {
   const qrPayload = attendant?.qr_code_payload?.trim() || SAMPLE_QR_PAYLOAD;
   const ticketLabel = attendant?.ticket_code?.trim() || SAMPLE_TICKET_CODE;
   const qr = QRCode.create(qrPayload, {
      errorCorrectionLevel: 'M',
   });

   const moduleCount = qr.modules.size;
   const moduleData = qr.modules.data;
   const totalBoxHeight = getQrLayerTotalHeight(layer);
   const pad = Math.max(0, Math.min(layer.padding, Math.floor(Math.min(layer.width, layer.height) * 0.35)));

   ctx.save();
   ctx.globalAlpha = Math.max(0, Math.min(1, layer.opacity));

   if (layer.backgroundOpacity > 0) {
      ctx.save();
      buildRoundedRectPath(ctx, layer.x, layer.y, layer.width, totalBoxHeight, layer.borderRadius);
      ctx.fillStyle = hexToRgba(layer.backgroundColor || '#ffffff', layer.backgroundOpacity);
      ctx.fill();
      ctx.restore();
   }

   const qrBoxSize = Math.max(24, Math.min(layer.width, layer.height) - pad * 2);
   const originX = layer.x + (layer.width - qrBoxSize) / 2;
   const originY = layer.y + (layer.height - qrBoxSize) / 2;
   const cellSize = qrBoxSize / Math.max(1, moduleCount);

   ctx.fillStyle = layer.foregroundColor || '#0f172a';

   // Integer-snapped coordinates guarantee razor-sharp module edges with zero anti-aliased gray seams
   for (let row = 0; row < moduleCount; row += 1) {
      const y0 = Math.round(originY + row * cellSize);
      const y1 = Math.round(originY + (row + 1) * cellSize);
      const h = y1 - y0;

      if (h <= 0) {
         continue;
      }

      let runStartCol = -1;
      for (let col = 0; col <= moduleCount; col += 1) {
         const isDark = col < moduleCount && moduleData[row * moduleCount + col] === 1;
         if (isDark && runStartCol === -1) {
            runStartCol = col;
         } else if (!isDark && runStartCol !== -1) {
            const x0 = Math.round(originX + runStartCol * cellSize);
            const x1 = Math.round(originX + col * cellSize);
            if (x1 > x0) {
               ctx.fillRect(x0, y0, x1 - x0, h);
            }
            runStartCol = -1;
         }
      }
   }

   if (layer.showTicketCode && ticketLabel) {
      const labelBandHeight = totalBoxHeight - layer.height;
      const fontSize = Math.max(10, layer.ticketFontSize);
      ctx.font = `700 ${fontSize}px ${FONT_FAMILY_OPTIONS[4].value}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = layer.foregroundColor || '#0f172a';
      ctx.fillText(
         ticketLabel,
         layer.x + layer.width / 2,
         layer.y + layer.height + labelBandHeight * 0.44,
         Math.max(24, layer.width - pad),
      );
   }

   ctx.restore();
};

const drawSingleLayer = (
   ctx: CanvasRenderingContext2D,
   layer: Types.Layer,
   loadedImages: Map<string, HTMLImageElement>,
   attendant?: Types.AttendantCard | null,
) => {
   if (!layer.visible) {
      return;
   }

   if (layer.kind === 'image') {
      const img = loadedImages.get(layer.storageKey);
      if (!img) {
         return;
      }

      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, layer.opacity));
      if (layer.borderRadius > 0) {
         buildRoundedRectPath(ctx, layer.x, layer.y, layer.width, layer.height, layer.borderRadius);
         ctx.clip();
      }
      drawFittedImage(ctx, img, layer.x, layer.y, layer.width, layer.height, layer.objectFit);
      ctx.restore();
      return;
   }

   if (layer.kind === 'qr') {
      drawQrLayerOnCanvas(ctx, layer, attendant);
      return;
   }

   drawTextLayerOnCanvas(ctx, layer, attendant);
};

const loadDraftImagesOnce = async (
   companyId: string,
   draft: Types.DraftTemplate,
   resolveUrl?: (storageKey: string) => string,
): Promise<Map<string, HTMLImageElement>> => {
   const getUrl = (key: string) => (resolveUrl ? resolveUrl(key) : buildInvitationAssetUrl(companyId, key));
   const keysToLoad = new Set<string>();

   if (draft.backgroundImageKey) {
      keysToLoad.add(draft.backgroundImageKey);
   }

   for (const layer of draft.layers) {
      if (layer.visible && layer.kind === 'image' && layer.storageKey) {
         keysToLoad.add(layer.storageKey);
      }
   }

   const loadedImages = new Map<string, HTMLImageElement>();
   await Promise.all(
      [...keysToLoad].map(async (key) => {
         try {
            const img = await loadHtmlImage(getUrl(key));
            loadedImages.set(key, img);
         } catch {
            // Skip broken asset without aborting export
         }
      }),
   );

   return loadedImages;
};

export const renderDraftToCanvas = async (params: {
   companyId: string;
   draft: Types.DraftTemplate;
   attendant?: Types.AttendantCard | null;
   resolveUrl?: (storageKey: string) => string;
}): Promise<HTMLCanvasElement> => {
   const { companyId, draft, attendant = null, resolveUrl } = params;

   await ensureDraftFontsLoaded(draft);

   const canvas = document.createElement('canvas');
   canvas.width = Math.max(200, Math.round(draft.width));
   canvas.height = Math.max(200, Math.round(draft.height));

   const ctx = canvas.getContext('2d');
   if (!ctx) {
      throw new Error('Canvas 2D context is unavailable.');
   }

   ctx.imageSmoothingEnabled = true;
   ctx.imageSmoothingQuality = 'high';

   ctx.fillStyle = draft.backgroundColor || '#ffffff';
   ctx.fillRect(0, 0, canvas.width, canvas.height);

   const loadedImages = await loadDraftImagesOnce(companyId, draft, resolveUrl);

   if (draft.backgroundImageKey) {
      const bgImg = loadedImages.get(draft.backgroundImageKey);
      if (bgImg) {
         drawFittedImage(ctx, bgImg, 0, 0, canvas.width, canvas.height, draft.backgroundFit);
      }
   }

   for (const layer of draft.layers) {
      drawSingleLayer(ctx, layer, loadedImages, attendant);
   }

   return canvas;
};

const canvasToBlob = (canvas: HTMLCanvasElement, mimeType: string, quality?: number): Promise<Blob> => {
   return new Promise((resolve, reject) => {
      canvas.toBlob(
         (blob) => {
            if (!blob) {
               reject(new Error('Failed to encode canvas image.'));
               return;
            }
            resolve(blob);
         },
         mimeType,
         quality,
      );
   });
};

/**
 * Pre-bakes the background and all static layers underneath the first dynamic (QR / guest-variable)
 * layer into a cached `baseCanvas` once, then reuses a single `workCanvas` across 1,000+ cards
 * so memory remains flat (~30 MB) and static artwork is never re-decoded.
 */
export const createPreparedBatchRenderer = async (params: {
   companyId: string;
   draft: Types.DraftTemplate;
   format: Types.ExportFormat;
   resolveUrl?: (storageKey: string) => string;
}) => {
   const { companyId, draft, format, resolveUrl } = params;

   await ensureDraftFontsLoaded(draft);

   const width = Math.max(200, Math.round(draft.width));
   const height = Math.max(200, Math.round(draft.height));
   const loadedImages = await loadDraftImagesOnce(companyId, draft, resolveUrl);

   const visibleLayers = draft.layers.filter((layer) => layer.visible);
   const firstDynamicIndex = visibleLayers.findIndex(
      (layer) => layer.kind === 'qr' || (layer.kind === 'text' && hasGuestVariables(layer.text)),
   );
   const splitIndex = firstDynamicIndex === -1 ? visibleLayers.length : firstDynamicIndex;
   const staticBaseLayers = visibleLayers.slice(0, splitIndex);
   const dynamicTailLayers = visibleLayers.slice(splitIndex);

   const baseCanvas = document.createElement('canvas');
   baseCanvas.width = width;
   baseCanvas.height = height;
   const baseCtx = baseCanvas.getContext('2d');
   if (!baseCtx) {
      throw new Error('Canvas 2D context is unavailable.');
   }

   baseCtx.imageSmoothingEnabled = true;
   baseCtx.imageSmoothingQuality = 'high';
   baseCtx.fillStyle = draft.backgroundColor || '#ffffff';
   baseCtx.fillRect(0, 0, width, height);

   if (draft.backgroundImageKey) {
      const bgImg = loadedImages.get(draft.backgroundImageKey);
      if (bgImg) {
         drawFittedImage(baseCtx, bgImg, 0, 0, width, height, draft.backgroundFit);
      }
   }

   for (const layer of staticBaseLayers) {
      drawSingleLayer(baseCtx, layer, loadedImages, null);
   }

   const workCanvas = document.createElement('canvas');
   workCanvas.width = width;
   workCanvas.height = height;
   const workCtx = workCanvas.getContext('2d');
   if (!workCtx) {
      throw new Error('Canvas 2D context is unavailable.');
   }

   workCtx.imageSmoothingEnabled = true;
   workCtx.imageSmoothingQuality = 'high';

   const mimeType = format === 'png' ? 'image/png' : 'image/jpeg';
   const quality = format === 'png' ? undefined : JPEG_EXPORT_QUALITY;

   const renderCardBlob = async (attendant: Types.AttendantCard): Promise<Blob> => {
      workCtx.clearRect(0, 0, width, height);
      workCtx.drawImage(baseCanvas, 0, 0);

      for (const layer of dynamicTailLayers) {
         drawSingleLayer(workCtx, layer, loadedImages, attendant);
      }

      return canvasToBlob(workCanvas, mimeType, quality);
   };

   const dispose = () => {
      baseCanvas.width = 0;
      baseCanvas.height = 0;
      workCanvas.width = 0;
      workCanvas.height = 0;
      loadedImages.clear();
   };

   return {
      renderCardBlob,
      dispose,
   };
};

export const exportDraftImageBlob = async (params: {
   companyId: string;
   draft: Types.DraftTemplate;
   format?: Types.ExportFormat;
   attendant?: Types.AttendantCard | null;
   resolveUrl?: (storageKey: string) => string;
}): Promise<Blob> => {
   const format = params.format ?? 'png';
   const canvas = await renderDraftToCanvas(params);
   return canvasToBlob(canvas, format === 'png' ? 'image/png' : 'image/jpeg', format === 'png' ? undefined : JPEG_EXPORT_QUALITY);
};

export const exportDraftPngBlob = async (params: {
   companyId: string;
   draft: Types.DraftTemplate;
   attendant?: Types.AttendantCard | null;
   resolveUrl?: (storageKey: string) => string;
}): Promise<Blob> => {
   return exportDraftImageBlob({ ...params, format: 'png' });
};

export const exportDraftThumbnailBlob = async (params: {
   companyId: string;
   draft: Types.DraftTemplate;
   resolveUrl?: (storageKey: string) => string;
}): Promise<Blob> => {
   const fullCanvas = await renderDraftToCanvas(params);
   const scale = Math.min(1, THUMBNAIL_MAX_WIDTH / fullCanvas.width);
   const thumbWidth = Math.max(80, Math.round(fullCanvas.width * scale));
   const thumbHeight = Math.max(60, Math.round(fullCanvas.height * scale));

   const thumbCanvas = document.createElement('canvas');
   thumbCanvas.width = thumbWidth;
   thumbCanvas.height = thumbHeight;

   const ctx = thumbCanvas.getContext('2d');
   if (!ctx) {
      return canvasToBlob(fullCanvas, 'image/jpeg', 0.84);
   }

   ctx.imageSmoothingEnabled = true;
   ctx.imageSmoothingQuality = 'high';
   ctx.drawImage(fullCanvas, 0, 0, thumbWidth, thumbHeight);

   return canvasToBlob(thumbCanvas, 'image/jpeg', 0.84);
};
