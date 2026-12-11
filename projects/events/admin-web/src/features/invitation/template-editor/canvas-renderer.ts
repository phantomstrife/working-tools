import { buildInvitationAssetUrl, THUMBNAIL_MAX_WIDTH } from './constants';

import type * as Types from './type';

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

const drawTextLayerOnCanvas = (ctx: CanvasRenderingContext2D, layer: Types.TextLayer) => {
   ctx.save();
   ctx.globalAlpha = Math.max(0, Math.min(1, layer.opacity));

   const stylePrefix = layer.italic ? 'italic ' : '';
   ctx.font = `${stylePrefix}${layer.fontWeight} ${layer.fontSize}px ${layer.fontFamily}`;
   ctx.textBaseline = 'top';

   const ctxWithSpacing = ctx as CanvasRenderingContext2D & { letterSpacing?: string };
   if (typeof ctxWithSpacing.letterSpacing !== 'undefined') {
      ctxWithSpacing.letterSpacing = `${layer.letterSpacing}px`;
   }

   const displayContent = layer.uppercase ? layer.text.toUpperCase() : layer.text;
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

export const renderDraftToCanvas = async (params: {
   companyId: string;
   draft: Types.DraftTemplate;
   resolveUrl?: (storageKey: string) => string;
}): Promise<HTMLCanvasElement> => {
   const { companyId, draft, resolveUrl } = params;
   const getUrl = (key: string) => (resolveUrl ? resolveUrl(key) : buildInvitationAssetUrl(companyId, key));

   if (typeof document !== 'undefined' && document.fonts?.ready) {
      await document.fonts.ready.catch(() => undefined);
   }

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
            // Skip broken asset without aborting full export
         }
      }),
   );

   if (draft.backgroundImageKey) {
      const bgImg = loadedImages.get(draft.backgroundImageKey);
      if (bgImg) {
         drawFittedImage(ctx, bgImg, 0, 0, canvas.width, canvas.height, draft.backgroundFit);
      }
   }

   for (const layer of draft.layers) {
      if (!layer.visible) {
         continue;
      }

      if (layer.kind === 'image') {
         const img = loadedImages.get(layer.storageKey);
         if (!img) {
            continue;
         }

         ctx.save();
         ctx.globalAlpha = Math.max(0, Math.min(1, layer.opacity));
         if (layer.borderRadius > 0) {
            buildRoundedRectPath(ctx, layer.x, layer.y, layer.width, layer.height, layer.borderRadius);
            ctx.clip();
         }
         drawFittedImage(ctx, img, layer.x, layer.y, layer.width, layer.height, layer.objectFit);
         ctx.restore();
      } else {
         drawTextLayerOnCanvas(ctx, layer);
      }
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

export const exportDraftPngBlob = async (params: {
   companyId: string;
   draft: Types.DraftTemplate;
   resolveUrl?: (storageKey: string) => string;
}): Promise<Blob> => {
   const canvas = await renderDraftToCanvas(params);
   return canvasToBlob(canvas, 'image/png');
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
