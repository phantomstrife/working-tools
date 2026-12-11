import { useCallback, useEffect, useMemo, useRef } from 'react';
import { toast } from 'sonner';

import { useDeepState } from '@admin-web/hooks/deep-state';
import { useTranslate } from '@admin-web/locale';
import { useServicesInvitationTemplateDelete } from '@admin-web/services/invitation-template/delete';
import { useServicesInvitationTemplateList } from '@admin-web/services/invitation-template/list';
import { useServicesInvitationTemplateRead } from '@admin-web/services/invitation-template/read';
import { useServicesInvitationTemplateSave } from '@admin-web/services/invitation-template/save';

import { exportDraftPngBlob, exportDraftThumbnailBlob } from './canvas-renderer';
import {
   buildInvitationAssetUrl,
   CANVAS_PRESETS,
   createLayerId,
   createStarterDraft,
   createTextLayer,
   FONT_FAMILY_OPTIONS,
   FONT_WEIGHT_OPTIONS,
   SNAP_THRESHOLD_CANVAS_PX,
   ZOOM_OPTIONS,
} from './constants';

import type * as Types from './type';

const readNaturalImageSize = (src: string): Promise<{ width: number; height: number }> => {
   return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
         resolve({
            width: img.naturalWidth || img.width || 800,
            height: img.naturalHeight || img.height || 600,
         });
      };
      img.onerror = () => reject(new Error('Invalid image file'));
      img.src = src;
   });
};

const slugifyFileName = (raw: string): string => {
   const clean = raw
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

   return clean || 'invitation-template';
};

export function useLogic(properties: Types.Properties) {
   const { companyId, event = null, onClose } = properties;

   const { translate } = useTranslate({
      prefix: 'features.invitation.template_editor',
   });

   const { translate: translateRoot } = useTranslate({
      prefix: '',
   });

   const stageViewportRef = useRef<HTMLDivElement | null>(null);
   const imageInputRef = useRef<HTMLInputElement | null>(null);
   const bgImageInputRef = useRef<HTMLInputElement | null>(null);
   const replaceImageInputRef = useRef<HTMLInputElement | null>(null);
   const localBlobUrlsRef = useRef<Map<string, string>>(new Map());

   const initialDraft = useMemo(
      () =>
         createStarterDraft({
            defaultName: event ? `Thiệp mời — ${event.name}` : 'Mẫu thiệp mời mới',
            headingText: 'THIỆP MỜI THAM DỰ',
            event,
         }),
      [event],
   );

   const [state, setState, setStateRaw] = useDeepState<Types.State>({
      sidebarTab: 'layers',
      provider: 'supabase',
      templates: [],
      isLoadingList: true,
      loadingTemplateId: '',
      deletingTemplateId: '',
      isUploadingAsset: false,
      isSaving: false,
      isExporting: false,
      isDragOverStage: false,
      zoom: 0,
      fitScale: 0.3,
      selectedLayerId: initialDraft.layers[0]?.id ?? '',
      snapCenterX: false,
      snapCenterY: false,
      draft: initialDraft,
   });

   const resolveErrorMessage = useCallback(
      (message: string) => {
         return message.startsWith('services.') ? translateRoot(message) : message;
      },
      [translateRoot],
   );

   const resolveAssetUrl = useCallback(
      (storageKey: string): string => {
         return localBlobUrlsRef.current.get(storageKey) ?? buildInvitationAssetUrl(companyId, storageKey);
      },
      [companyId],
   );

   useEffect(() => {
      const cache = localBlobUrlsRef.current;
      return () => {
         cache.forEach((blobUrl) => URL.revokeObjectURL(blobUrl));
         cache.clear();
      };
   }, []);

   const fetchTemplates = useCallback(async () => {
      if (!companyId) {
         return;
      }

      setState({ isLoadingList: true });
      const listResult = await useServicesInvitationTemplateList({ companyId });

      if (listResult.error) {
         setState({ isLoadingList: false });
         toast.error(resolveErrorMessage(listResult.message));
         return;
      }

      setState({
         provider: listResult.data.provider,
         templates: listResult.data.templates,
         isLoadingList: false,
      });
   }, [companyId, resolveErrorMessage, setState]);

   useEffect(() => {
      void fetchTemplates();
   }, [fetchTemplates]);

   const recomputeFitScale = useCallback(() => {
      const viewport = stageViewportRef.current;
      if (!viewport) {
         return;
      }

      const availW = Math.max(160, viewport.clientWidth - 56);
      const availH = Math.max(160, viewport.clientHeight - 56);
      const scale = Math.min(1, availW / Math.max(200, state.draft.width), availH / Math.max(200, state.draft.height));
      const rounded = Math.max(0.08, Math.round(scale * 1000) / 1000);

      setState(rounded, 'fitScale');
   }, [setState, state.draft.height, state.draft.width]);

   useEffect(() => {
      recomputeFitScale();

      const viewport = stageViewportRef.current;
      if (!viewport || typeof ResizeObserver === 'undefined') {
         return;
      }

      const observer = new ResizeObserver(() => {
         recomputeFitScale();
      });
      observer.observe(viewport);

      return () => {
         observer.disconnect();
      };
   }, [recomputeFitScale]);

   const displayScale = state.zoom > 0 ? state.zoom : state.fitScale;

   const selectedLayer = useMemo(
      () => state.draft.layers.find((layer) => layer.id === state.selectedLayerId) ?? null,
      [state.draft.layers, state.selectedLayerId],
   );

   const updateDraft = useCallback(
      (updater: (previous: Types.DraftTemplate) => Types.DraftTemplate) => {
         setStateRaw((prev) => ({
            ...prev,
            draft: updater(prev.draft),
         }));
      },
      [setStateRaw],
   );

   const updateLayerById = useCallback(
      (layerId: string, updater: (layer: Types.Layer) => Types.Layer) => {
         updateDraft((prev) => ({
            ...prev,
            layers: prev.layers.map((item) => (item.id === layerId ? updater(item) : item)),
         }));
      },
      [updateDraft],
   );

   const uploadAssetBlob = useCallback(
      async (fileOrBlob: File | Blob, fallbackName: string): Promise<{ key: string; blobUrl: string } | null> => {
         const file =
            fileOrBlob instanceof File
               ? fileOrBlob
               : new File([fileOrBlob], fallbackName, { type: fileOrBlob.type || 'image/png' });

         const formData = new FormData();
         formData.append('companyId', companyId);
         formData.append('file', file);

         const response = await fetch('/api/invitation-templates/upload', {
            method: 'POST',
            body: formData,
         });

         const payload = (await response.json().catch(() => null)) as
            | { error: false; data: { key: string; url: string } }
            | { error: true; message?: string }
            | null;

         if (!response.ok || !payload || payload.error) {
            const msg = payload && payload.error && payload.message ? payload.message : 'Upload failed';
            toast.error(resolveErrorMessage(msg));
            return null;
         }

         const blobUrl = URL.createObjectURL(file);
         localBlobUrlsRef.current.set(payload.data.key, blobUrl);

         return {
            key: payload.data.key,
            blobUrl,
         };
      },
      [companyId, resolveErrorMessage],
   );

   const importImageFile = useCallback(
      async (file: File, mode: 'layer' | 'background' | 'replace') => {
         if (!file.type.startsWith('image/')) {
            toast.error(translate('toast.invalid_image'));
            return;
         }

         setState({ isUploadingAsset: true });

         try {
            const tempUrl = URL.createObjectURL(file);
            let dims = { width: 800, height: 600 };
            try {
               dims = await readNaturalImageSize(tempUrl);
            } finally {
               URL.revokeObjectURL(tempUrl);
            }

            const uploaded = await uploadAssetBlob(file, file.name || 'image.png');
            if (!uploaded) {
               return;
            }

            if (mode === 'background') {
               updateDraft((prev) => ({
                  ...prev,
                  backgroundImageKey: uploaded.key,
               }));
               toast.success(translate('toast.background_updated'));
               return;
            }

            if (mode === 'replace' && selectedLayer && selectedLayer.kind === 'image') {
               const nextHeight = Math.max(
                  40,
                  Math.round(selectedLayer.width * (dims.height / Math.max(1, dims.width))),
               );
               updateLayerById(selectedLayer.id, (layer) =>
                  layer.kind === 'image'
                     ? {
                          ...layer,
                          storageKey: uploaded.key,
                          naturalWidth: dims.width,
                          naturalHeight: dims.height,
                          height: nextHeight,
                       }
                     : layer,
               );
               return;
            }

            const maxTargetW = state.draft.width * 0.55;
            const maxTargetH = state.draft.height * 0.55;
            const fitRatio = Math.min(1, maxTargetW / dims.width, maxTargetH / dims.height);
            const targetW = Math.max(80, Math.round(dims.width * fitRatio));
            const targetH = Math.max(80, Math.round(dims.height * fitRatio));

            const nextLayer: Types.ImageLayer = {
               id: createLayerId('img'),
               kind: 'image',
               name: file.name.replace(/\.[^.]+$/, '') || 'Hình ảnh',
               storageKey: uploaded.key,
               naturalWidth: dims.width,
               naturalHeight: dims.height,
               x: Math.round((state.draft.width - targetW) / 2),
               y: Math.round((state.draft.height - targetH) / 2),
               width: targetW,
               height: targetH,
               objectFit: 'contain',
               borderRadius: 0,
               opacity: 1,
               visible: true,
               locked: false,
            };

            setStateRaw((prev) => ({
               ...prev,
               sidebarTab: 'layers',
               selectedLayerId: nextLayer.id,
               draft: {
                  ...prev.draft,
                  layers: [...prev.draft.layers, nextLayer],
               },
            }));
         } finally {
            setState({ isUploadingAsset: false });
         }
      },
      [
         selectedLayer,
         setState,
         setStateRaw,
         state.draft.height,
         state.draft.width,
         translate,
         updateDraft,
         updateLayerById,
         uploadAssetBlob,
      ],
   );

   const handleAddTextLayer = useCallback(
      (presetText?: string, presetLabel?: string) => {
         const newLayer = createTextLayer({
            canvasWidth: state.draft.width,
            canvasHeight: state.draft.height,
            name: presetLabel || `${translate('defaults.text_layer_name')} ${state.draft.layers.length + 1}`,
            text: presetText || translate('defaults.sample_text'),
            yRatio: 0.42,
         });

         setStateRaw((prev) => ({
            ...prev,
            sidebarTab: 'layers',
            selectedLayerId: newLayer.id,
            draft: {
               ...prev.draft,
               layers: [...prev.draft.layers, newLayer],
            },
         }));
      },
      [setStateRaw, state.draft.height, state.draft.layers.length, state.draft.width, translate],
   );

   const handleNewDraft = useCallback(() => {
      const fresh = createStarterDraft({
         defaultName: event ? `Thiệp mời — ${event.name}` : 'Mẫu thiệp mời mới',
         headingText: 'THIỆP MỜI THAM DỰ',
         event,
      });

      setState({
         selectedLayerId: fresh.layers[0]?.id ?? '',
         draft: fresh,
      });
   }, [event, setState]);

   const handleLoadTemplate = useCallback(
      async (templateId: string) => {
         if (state.loadingTemplateId) {
            return;
         }

         setState({ loadingTemplateId: templateId });
         const readResult = await useServicesInvitationTemplateRead({
            companyId,
            templateId,
         });

         setState({ loadingTemplateId: '' });

         if (readResult.error) {
            toast.error(resolveErrorMessage(readResult.message));
            return;
         }

         const doc = readResult.data.template;
         setState({
            selectedLayerId: doc.layers[doc.layers.length - 1]?.id ?? '',
            draft: {
               id: doc.id,
               name: doc.name,
               width: doc.width,
               height: doc.height,
               backgroundColor: doc.backgroundColor,
               backgroundImageKey: doc.backgroundImageKey,
               backgroundFit: doc.backgroundFit,
               layers: doc.layers,
               thumbnailKey: doc.thumbnailKey,
            },
         });
         toast.success(translate('toast.loaded', { name: doc.name }));
      },
      [companyId, resolveErrorMessage, setState, state.loadingTemplateId, translate],
   );

   const handleSaveTemplate = useCallback(
      async (saveAsCopy = false) => {
         if (state.isSaving) {
            return;
         }

         const trimmedName = state.draft.name.trim();
         if (!trimmedName) {
            toast.error(translate('toast.missing_name'));
            return;
         }

         setState({ isSaving: true });

         try {
            let thumbnailKey = saveAsCopy ? null : state.draft.thumbnailKey;

            try {
               const thumbBlob = await exportDraftThumbnailBlob({
                  companyId,
                  draft: state.draft,
                  resolveUrl: resolveAssetUrl,
               });
               const uploadedThumb = await uploadAssetBlob(thumbBlob, 'thumbnail.jpg');
               if (uploadedThumb) {
                  thumbnailKey = uploadedThumb.key;
               }
            } catch {
               // Proceed saving template JSON even if thumbnail capture fails
            }

            const saveResult = await useServicesInvitationTemplateSave({
               companyId,
               template: {
                  id: saveAsCopy ? undefined : state.draft.id || undefined,
                  name: saveAsCopy ? `${trimmedName} (Bản sao)` : trimmedName,
                  width: state.draft.width,
                  height: state.draft.height,
                  backgroundColor: state.draft.backgroundColor,
                  backgroundImageKey: state.draft.backgroundImageKey,
                  backgroundFit: state.draft.backgroundFit,
                  layers: state.draft.layers,
                  thumbnailKey,
               },
            });

            if (saveResult.error) {
               toast.error(resolveErrorMessage(saveResult.message));
               return;
            }

            const saved = saveResult.data.template;
            setStateRaw((prev) => ({
               ...prev,
               draft: {
                  ...prev.draft,
                  id: saved.id,
                  name: saved.name,
                  thumbnailKey: saved.thumbnailKey,
               },
               templates: [
                  saveResult.data.summary,
                  ...prev.templates.filter((item) => item.id !== saveResult.data.summary.id),
               ],
            }));

            toast.success(translate('toast.saved', { name: saved.name }));
         } finally {
            setState({ isSaving: false });
         }
      },
      [companyId, resolveAssetUrl, resolveErrorMessage, setState, setStateRaw, state.draft, state.isSaving, translate, uploadAssetBlob],
   );

   const handleDeleteTemplate = useCallback(
      async (templateId: string) => {
         if (state.deletingTemplateId) {
            return;
         }

         setState({ deletingTemplateId: templateId });
         const delResult = await useServicesInvitationTemplateDelete({
            companyId,
            templateId,
         });
         setState({ deletingTemplateId: '' });

         if (delResult.error) {
            toast.error(resolveErrorMessage(delResult.message));
            return;
         }

         setStateRaw((prev) => ({
            ...prev,
            templates: prev.templates.filter((item) => item.id !== templateId),
            draft: prev.draft.id === templateId ? { ...prev.draft, id: '', thumbnailKey: null } : prev.draft,
         }));
         toast.success(translate('toast.deleted'));
      },
      [companyId, resolveErrorMessage, setState, setStateRaw, state.deletingTemplateId, translate],
   );

   const handleExportPng = useCallback(async () => {
      if (state.isExporting) {
         return;
      }

      setState({ isExporting: true });
      try {
         const blob = await exportDraftPngBlob({
            companyId,
            draft: state.draft,
            resolveUrl: resolveAssetUrl,
         });
         const url = URL.createObjectURL(blob);
         const link = document.createElement('a');
         link.href = url;
         link.download = `${slugifyFileName(state.draft.name)}-${state.draft.width}x${state.draft.height}.png`;
         document.body.appendChild(link);
         link.click();
         document.body.removeChild(link);
         window.setTimeout(() => URL.revokeObjectURL(url), 1000);

         toast.success(translate('toast.exported'));
      } catch {
         toast.error(translate('toast.export_failed'));
      } finally {
         setState({ isExporting: false });
      }
   }, [companyId, resolveAssetUrl, setState, state.draft, state.isExporting, translate]);

   const handlePrint = useCallback(async () => {
      if (state.isExporting) {
         return;
      }

      setState({ isExporting: true });
      try {
         const blob = await exportDraftPngBlob({
            companyId,
            draft: state.draft,
            resolveUrl: resolveAssetUrl,
         });
         const objectUrl = URL.createObjectURL(blob);
         const isLandscape = state.draft.width >= state.draft.height;
         const printWin = window.open('', '_blank');

         if (!printWin) {
            URL.revokeObjectURL(objectUrl);
            toast.error(translate('toast.popup_blocked'));
            return;
         }

         printWin.document.write(`<!DOCTYPE html>
<html>
   <head>
      <meta charset="utf-8" />
      <title>${state.draft.name.replace(/[<>&"]/g, '')}</title>
      <style>
         @page { size: ${isLandscape ? 'landscape' : 'portrait'}; margin: 0; }
         html, body { margin: 0; padding: 0; width: 100%; height: 100%; background: #ffffff; display: flex; align-items: center; justify-content: center; }
         img { max-width: 100vw; max-height: 100vh; width: auto; height: auto; object-fit: contain; display: block; }
      </style>
   </head>
   <body>
      <img src="${objectUrl}" onload="setTimeout(function(){ window.focus(); window.print(); }, 120);" />
   </body>
</html>`);
         printWin.document.close();
      } catch {
         toast.error(translate('toast.export_failed'));
      } finally {
         setState({ isExporting: false });
      }
   }, [companyId, resolveAssetUrl, setState, state.draft, state.isExporting, translate]);

   const handleDeleteSelectedLayer = useCallback(
      (targetId?: string) => {
         const idToRemove = targetId ?? state.selectedLayerId;
         if (!idToRemove) {
            return;
         }

         setStateRaw((prev) => {
            const remaining = prev.draft.layers.filter((item) => item.id !== idToRemove);
            return {
               ...prev,
               selectedLayerId:
                  prev.selectedLayerId === idToRemove
                     ? (remaining[remaining.length - 1]?.id ?? '')
                     : prev.selectedLayerId,
               draft: {
                  ...prev.draft,
                  layers: remaining,
               },
            };
         });
      },
      [setStateRaw, state.selectedLayerId],
   );

   const handleDuplicateLayer = useCallback(
      (layerId: string) => {
         const source = state.draft.layers.find((item) => item.id === layerId);
         if (!source) {
            return;
         }

         const cloned: Types.Layer = {
            ...source,
            id: createLayerId(source.kind === 'image' ? 'img' : 'txt'),
            name: `${source.name} (Copy)`,
            x: Math.min(state.draft.width - 60, source.x + 40),
            y: Math.min(state.draft.height - 60, source.y + 40),
            locked: false,
         };

         setStateRaw((prev) => ({
            ...prev,
            selectedLayerId: cloned.id,
            draft: {
               ...prev.draft,
               layers: [...prev.draft.layers, cloned],
            },
         }));
      },
      [setStateRaw, state.draft.height, state.draft.layers, state.draft.width],
   );

   const handleMoveLayerOrder = useCallback(
      (layerId: string, direction: 'up' | 'down') => {
         updateDraft((prev) => {
            const idx = prev.layers.findIndex((item) => item.id === layerId);
            if (idx === -1) {
               return prev;
            }

            const swapIdx = direction === 'up' ? idx + 1 : idx - 1;
            if (swapIdx < 0 || swapIdx >= prev.layers.length) {
               return prev;
            }

            const next = [...prev.layers];
            const temp = next[idx];
            next[idx] = next[swapIdx];
            next[swapIdx] = temp;

            return {
               ...prev,
               layers: next,
            };
         });
      },
      [updateDraft],
   );

   const handleLayerDragStart = useCallback(
      (layer: Types.Layer, event: React.PointerEvent<HTMLDivElement>) => {
         if (event.button !== 0) {
            return;
         }

         event.stopPropagation();
         setState(layer.id, 'selectedLayerId');

         if (layer.locked) {
            return;
         }

         const layerEl = event.currentTarget;
         const approxHeight =
            layer.kind === 'image' ? layer.height : Math.round(layerEl.offsetHeight || layer.fontSize * 1.5);
         const startClientX = event.clientX;
         const startClientY = event.clientY;
         const startX = layer.x;
         const startY = layer.y;
         const canvasW = state.draft.width;
         const canvasH = state.draft.height;
         const scale = displayScale || 0.25;

         const onMove = (moveEvent: PointerEvent) => {
            const dx = (moveEvent.clientX - startClientX) / scale;
            const dy = (moveEvent.clientY - startClientY) / scale;
            let nextX = Math.round(startX + dx);
            let nextY = Math.round(startY + dy);

            const centerTargetX = Math.round((canvasW - layer.width) / 2);
            const centerTargetY = Math.round((canvasH - approxHeight) / 2);
            const snappedX = Math.abs(nextX - centerTargetX) <= SNAP_THRESHOLD_CANVAS_PX;
            const snappedY = Math.abs(nextY - centerTargetY) <= SNAP_THRESHOLD_CANVAS_PX;

            if (snappedX) {
               nextX = centerTargetX;
            }
            if (snappedY) {
               nextY = centerTargetY;
            }

            setStateRaw((prev) => ({
               ...prev,
               snapCenterX: snappedX,
               snapCenterY: snappedY,
               draft: {
                  ...prev.draft,
                  layers: prev.draft.layers.map((item) =>
                     item.id === layer.id ? { ...item, x: nextX, y: nextY } : item,
                  ),
               },
            }));
         };

         const onUp = () => {
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
            window.removeEventListener('pointercancel', onUp);
            setState({ snapCenterX: false, snapCenterY: false });
         };

         window.addEventListener('pointermove', onMove);
         window.addEventListener('pointerup', onUp);
         window.addEventListener('pointercancel', onUp);
      },
      [displayScale, setState, setStateRaw, state.draft.height, state.draft.width],
   );

   const handleLayerResizeStart = useCallback(
      (layer: Types.Layer, mode: 'corner' | 'east', event: React.PointerEvent<HTMLDivElement>) => {
         if (event.button !== 0 || layer.locked) {
            return;
         }

         event.stopPropagation();
         event.preventDefault();

         const startClientX = event.clientX;
         const startClientY = event.clientY;
         const startW = layer.width;
         const startH = layer.kind === 'image' ? layer.height : 0;
         const aspectRatio =
            layer.kind === 'image' ? layer.width / Math.max(1, layer.height) : 1;
         const scale = displayScale || 0.25;

         const onMove = (moveEvent: PointerEvent) => {
            const dx = (moveEvent.clientX - startClientX) / scale;
            const dy = (moveEvent.clientY - startClientY) / scale;
            const nextW = Math.max(60, Math.round(startW + dx));

            if (layer.kind === 'image' && mode === 'corner') {
               const nextH = moveEvent.shiftKey
                  ? Math.max(60, Math.round(startH + dy))
                  : Math.max(60, Math.round(nextW / aspectRatio));

               updateLayerById(layer.id, (item) =>
                  item.kind === 'image' ? { ...item, width: nextW, height: nextH } : item,
               );
            } else {
               updateLayerById(layer.id, (item) => ({ ...item, width: nextW }));
            }
         };

         const onUp = () => {
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
            window.removeEventListener('pointercancel', onUp);
         };

         window.addEventListener('pointermove', onMove);
         window.addEventListener('pointerup', onUp);
         window.addEventListener('pointercancel', onUp);
      },
      [displayScale, updateLayerById],
   );

   const handleCenterLayer = useCallback(
      (axis: 'x' | 'y') => {
         if (!selectedLayer) {
            return;
         }

         updateLayerById(selectedLayer.id, (layer) => {
            if (axis === 'x') {
               return {
                  ...layer,
                  x: Math.round((state.draft.width - layer.width) / 2),
               };
            }

            const approxH = layer.kind === 'image' ? layer.height : Math.round(layer.fontSize * layer.lineHeight);
            return {
               ...layer,
               y: Math.round((state.draft.height - approxH) / 2),
            };
         });
      },
      [selectedLayer, state.draft.height, state.draft.width, updateLayerById],
   );

   const handlePromoteImageToBackground = useCallback(() => {
      if (!selectedLayer || selectedLayer.kind !== 'image') {
         return;
      }

      const bgKey = selectedLayer.storageKey;
      const matchW = selectedLayer.naturalWidth || state.draft.width;
      const matchH = selectedLayer.naturalHeight || state.draft.height;
      const removedId = selectedLayer.id;

      setStateRaw((prev) => ({
         ...prev,
         selectedLayerId: '',
         draft: {
            ...prev.draft,
            width: matchW >= 200 && matchW <= 8000 ? matchW : prev.draft.width,
            height: matchH >= 200 && matchH <= 8000 ? matchH : prev.draft.height,
            backgroundImageKey: bgKey,
            backgroundFit: 'cover',
            layers: prev.draft.layers.filter((item) => item.id !== removedId),
         },
      }));
      toast.success(translate('toast.background_updated'));
   }, [selectedLayer, setStateRaw, state.draft.height, state.draft.width, translate]);

   const handleMatchBackgroundSize = useCallback(async () => {
      if (!state.draft.backgroundImageKey) {
         return;
      }

      try {
         const dims = await readNaturalImageSize(resolveAssetUrl(state.draft.backgroundImageKey));
         const clampedW = Math.min(8000, Math.max(200, dims.width));
         const clampedH = Math.min(8000, Math.max(200, dims.height));
         updateDraft((prev) => ({
            ...prev,
            width: clampedW,
            height: clampedH,
         }));
      } catch {
         toast.error(translate('toast.invalid_image'));
      }
   }, [resolveAssetUrl, state.draft.backgroundImageKey, translate, updateDraft]);

   useEffect(() => {
      const onKeyDown = (e: KeyboardEvent) => {
         const target = e.target;
         if (
            target instanceof HTMLElement &&
            (target.tagName === 'INPUT' ||
               target.tagName === 'TEXTAREA' ||
               target.tagName === 'SELECT' ||
               target.isContentEditable)
         ) {
            return;
         }

         if (!selectedLayer || selectedLayer.locked) {
            return;
         }

         if (e.key === 'Delete' || e.key === 'Backspace') {
            e.preventDefault();
            handleDeleteSelectedLayer(selectedLayer.id);
            return;
         }

         const step = e.shiftKey ? 10 : 1;
         if (e.key === 'ArrowLeft') {
            e.preventDefault();
            updateLayerById(selectedLayer.id, (l) => ({ ...l, x: l.x - step }));
         } else if (e.key === 'ArrowRight') {
            e.preventDefault();
            updateLayerById(selectedLayer.id, (l) => ({ ...l, x: l.x + step }));
         } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            updateLayerById(selectedLayer.id, (l) => ({ ...l, y: l.y - step }));
         } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            updateLayerById(selectedLayer.id, (l) => ({ ...l, y: l.y + step }));
         }
      };

      window.addEventListener('keydown', onKeyDown);
      return () => window.removeEventListener('keydown', onKeyDown);
   }, [handleDeleteSelectedLayer, selectedLayer, updateLayerById]);

   const handleStageDrop = useCallback(
      (e: React.DragEvent<HTMLDivElement>) => {
         e.preventDefault();
         setState(false, 'isDragOverStage');

         const files = Array.from(e.dataTransfer.files ?? []).filter((f) => f.type.startsWith('image/'));
         if (files.length === 0) {
            return;
         }

         files.forEach((file) => {
            void importImageFile(file, 'layer');
         });
      },
      [importImageFile, setState],
   );

   const activePresetId = useMemo(() => {
      const matched = CANVAS_PRESETS.find((p) => p.width === state.draft.width && p.height === state.draft.height);
      return matched?.id ?? 'custom';
   }, [state.draft.height, state.draft.width]);

   const handlePresetChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      const preset = CANVAS_PRESETS.find((item) => item.id === e.target.value);
      if (!preset) {
         return;
      }

      updateDraft((prev) => ({
         ...prev,
         width: preset.width,
         height: preset.height,
      }));
   };

   const formattedEventStartTime = useMemo(() => {
      if (!event?.start_time) {
         return '';
      }

      return new Date(event.start_time).toLocaleString('vi-VN', {
         timeZone: 'Asia/Ho_Chi_Minh',
      });
   }, [event]);

   return {
      stageViewportRef,
      imageInputRef,
      bgImageInputRef,
      replaceImageInputRef,
      state,
      param: {
         event,
         formattedEventStartTime,
         displayScale,
         selectedLayer,
         activePresetId,
         presets: CANVAS_PRESETS,
         fontOptions: FONT_FAMILY_OPTIONS,
         weightOptions: FONT_WEIGHT_OPTIONS,
         zoomOptions: ZOOM_OPTIONS,
         orderedLayersTopFirst: [...state.draft.layers].reverse(),
      },
      func: {
         translate,
         setState,
         updateDraft,
         updateLayerById,
         resolveAssetUrl,
         importImageFile,
         handleAddTextLayer,
         handleNewDraft,
         handleLoadTemplate,
         handleSaveTemplate,
         handleDeleteTemplate,
         handleExportPng,
         handlePrint,
         handleDeleteSelectedLayer,
         handleDuplicateLayer,
         handleMoveLayerOrder,
         handleLayerDragStart,
         handleLayerResizeStart,
         handleCenterLayer,
         handlePromoteImageToBackground,
         handleMatchBackgroundSize,
         handleStageDrop,
         handlePresetChange,
         onClose,
      },
   };
}
