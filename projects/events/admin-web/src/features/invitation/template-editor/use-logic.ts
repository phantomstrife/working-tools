import { useCallback, useEffect, useMemo, useRef } from 'react';
import { toast } from 'sonner';

import { useDeepState } from '@admin-web/hooks/deep-state';
import { useTranslate } from '@admin-web/locale';
import { useServicesGameLuckyDrawAttendantInvitationList } from '@admin-web/services/game-lucky-draw/attendant-invitation-list';
import { useServicesInvitationTemplateDelete } from '@admin-web/services/invitation-template/delete';
import { useServicesInvitationTemplateList } from '@admin-web/services/invitation-template/list';
import { useServicesInvitationTemplateRead } from '@admin-web/services/invitation-template/read';
import { useServicesInvitationTemplateSave } from '@admin-web/services/invitation-template/save';
import { createZipStreamWriter } from '@admin-web/utilities/zip-stream';

import {
   buildQrSvgDataUrl,
   createPreparedBatchRenderer,
   exportDraftImageBlob,
   exportDraftPngBlob,
   exportDraftThumbnailBlob,
   hasGuestVariables,
   interpolateGuestText,
   preloadInvitationEditorFonts,
} from './canvas-renderer';
import {
   BATCH_FOLDER_CHIPS,
   buildInvitationAssetUrl,
   CANVAS_PRESETS,
   createLayerId,
   createQrLayer,
   createStarterDraft,
   createTextLayer,
   DEFAULT_EMPTY_FOLDER_FALLBACK,
   DEFAULT_FOLDER_PATTERN_EXAMPLE,
   FONT_FAMILY_OPTIONS,
   FONT_WEIGHT_OPTIONS,
   getQrLayerTotalHeight,
   GUEST_VARIABLE_CHIPS,
   MAX_BYTES_PER_ZIP_PART,
   MAX_CARDS_PER_MEMORY_ZIP,
   resolveRenderedFontFamily,
   SAMPLE_QR_PAYLOAD,
   SAMPLE_TICKET_CODE,
   SNAP_THRESHOLD_CANVAS_PX,
   ZOOM_OPTIONS,
} from './constants';

import type * as Types from './type';

interface FileSystemWritableLike {
   write: (data: Blob | Uint8Array) => Promise<void>;
   close: () => Promise<void>;
}

interface FileSystemFileHandleLike {
   createWritable: () => Promise<FileSystemWritableLike>;
}

interface FileSystemDirectoryHandleLike {
   getDirectoryHandle: (name: string, options?: { create?: boolean }) => Promise<FileSystemDirectoryHandleLike>;
   getFileHandle: (name: string, options?: { create?: boolean }) => Promise<FileSystemFileHandleLike>;
}

interface FilePickerWindow {
   showDirectoryPicker?: (options?: { mode?: 'read' | 'readwrite' }) => Promise<FileSystemDirectoryHandleLike>;
   showSaveFilePicker?: (options?: {
      suggestedName?: string;
      types?: Array<{
         description?: string;
         accept: Record<string, string[]>;
      }>;
   }) => Promise<FileSystemFileHandleLike>;
}

const isUserPickerAbort = (error: unknown): boolean => {
   return error instanceof DOMException && error.name === 'AbortError';
};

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

   return clean || 'invitation-card';
};

const sanitizeTicketPart = (ticketCode: string): string => {
   const clean = ticketCode
      .trim()
      .replace(/[^a-zA-Z0-9_-]+/g, '-')
      .replace(/^-+|-+$/g, '');

   return clean || 'TICKET';
};

const buildUniqueCardFileName = (
   attendant: Types.AttendantCard,
   extension: 'jpg' | 'png',
   usedPaths: Set<string>,
   folderPrefix = '',
): string => {
   const base = `${sanitizeTicketPart(attendant.ticket_code)}_${slugifyFileName(attendant.full_name)}`;
   let candidate = `${base}.${extension}`;
   let suffix = 2;

   while (usedPaths.has(`${folderPrefix}${candidate}`.toLowerCase())) {
      candidate = `${base}-${suffix}.${extension}`;
      suffix += 1;
   }

   usedPaths.add(`${folderPrefix}${candidate}`.toLowerCase());
   return candidate;
};

const sanitizeFolderSegment = (rawSegment: string, fallback = DEFAULT_EMPTY_FOLDER_FALLBACK): string => {
   const cleaned = rawSegment
      .replace(/[<>:"/\\|?*\u0000-\u001F]+/g, '-')
      .replace(/\s+/g, ' ')
      .replace(/^[\s.]+|[\s.]+$/g, '')
      .slice(0, 100)
      .replace(/^[\s.]+|[\s.]+$/g, '');

   return cleaned || fallback;
};

const getPlainMetadataObject = (
   metadata: Types.AttendantCard['custom_metadata'],
): Record<string, unknown> | null => {
   if (typeof metadata !== 'object' || metadata === null || Array.isArray(metadata)) {
      return null;
   }

   return metadata as Record<string, unknown>;
};

const formatMetadataFolderValue = (value: unknown): string => {
   if (value === null || value === undefined) {
      return '';
   }

   if (typeof value === 'string') {
      return value.trim();
   }

   if (typeof value === 'number' || typeof value === 'boolean') {
      return String(value);
   }

   return '';
};

const lookupMetadataField = (
   attendant: Types.AttendantCard,
   targetKey: string,
   knownMetadataKeys: ReadonlySet<string>,
): { matched: boolean; value: string } => {
   const trimmedTarget = targetKey.trim();
   const loweredTarget = trimmedTarget.toLowerCase();
   const normalizedTarget = loweredTarget.replace(/[\s-]+/g, '_');

   if (!trimmedTarget || normalizedTarget === 'is_absent_forfeited') {
      return { matched: false, value: '' };
   }

   const meta = getPlainMetadataObject(attendant.custom_metadata);
   if (meta) {
      if (trimmedTarget in meta) {
         return {
            matched: true,
            value: formatMetadataFolderValue(meta[trimmedTarget]),
         };
      }

      for (const [entryKey, entryVal] of Object.entries(meta)) {
         const entryLower = entryKey.trim().toLowerCase();
         if (entryLower === loweredTarget || entryLower.replace(/[\s-]+/g, '_') === normalizedTarget) {
            return {
               matched: true,
               value: formatMetadataFolderValue(entryVal),
            };
         }
      }
   }

   for (const knownKey of knownMetadataKeys) {
      const knownLower = knownKey.toLowerCase();
      if (knownLower === loweredTarget || knownLower.replace(/[\s-]+/g, '_') === normalizedTarget) {
         return {
            matched: true,
            value: '',
         };
      }
   }

   return { matched: false, value: '' };
};

const resolveAttendantFolderField = (
   attendant: Types.AttendantCard,
   rawKey: string,
   knownMetadataKeys: ReadonlySet<string>,
): { matched: boolean; value: string } => {
   const trimmed = rawKey.trim();
   if (!trimmed) {
      return { matched: false, value: '' };
   }

   const metaPrefixMatch = /^(?:custom_metadata|metadata)\.(.+)$/i.exec(trimmed);
   if (metaPrefixMatch) {
      const subResult = lookupMetadataField(attendant, metaPrefixMatch[1], knownMetadataKeys);
      return {
         matched: true,
         value: subResult.value,
      };
   }

   const normalized = trimmed.toLowerCase().replace(/[\s-]+/g, '_');

   switch (normalized) {
      case 'company':
      case 'company_name':
      case 'cong_ty':
      case 'công_ty':
      case 'cong_ty_/_don_vi':
      case 'công_ty_/_đơn_vị':
         return { matched: true, value: attendant.company_name?.trim() || '' };

      case 'group':
      case 'group_name':
      case 'khoi':
      case 'khối':
      case 'nhom':
      case 'nhóm':
      case 'khoi_/_nhom':
      case 'khối_/_nhóm':
         return { matched: true, value: attendant.group_name?.trim() || '' };

      case 'department':
      case 'phong_ban':
      case 'phòng_ban':
         return { matched: true, value: attendant.department?.trim() || '' };

      case 'sale_in_charge':
      case 'sale':
      case 'sale_phu_trach':
      case 'sale_phụ_trách':
         return { matched: true, value: attendant.sale_in_charge?.trim() || '' };

      case 'salutation':
      case 'danh_xung':
      case 'danh_xưng':
         return { matched: true, value: attendant.salutation?.trim() || '' };

      case 'accommodation':
      case 'luu_tru':
      case 'lưu_trú':
         return {
            matched: true,
            value: attendant.accommodation ? 'VIP-Luu-tru' : 'Khong-luu-tru',
         };

      case 'ticket_code':
      case 'ticket':
      case 'ma_ve':
      case 'mã_vé':
         return { matched: true, value: attendant.ticket_code?.trim() || '' };

      case 'full_name':
      case 'ho_va_ten':
      case 'họ_và_tên':
         return { matched: true, value: attendant.full_name?.trim() || '' };

      case 'representative':
      case 'nguoi_dai_dien':
      case 'người_đại_diện':
         return { matched: true, value: attendant.representative?.trim() || '' };

      default:
         return lookupMetadataField(attendant, trimmed, knownMetadataKeys);
   }
};

const resolveFolderSegmentsForAttendant = (
   attendant: Types.AttendantCard,
   folderPattern: string,
   emptyFallbackRaw: string,
   knownMetadataKeys: ReadonlySet<string>,
): string[] => {
   const trimmedPattern = folderPattern.trim();
   if (!trimmedPattern) {
      return [];
   }

   const safeFallback = sanitizeFolderSegment(emptyFallbackRaw.trim(), DEFAULT_EMPTY_FOLDER_FALLBACK);
   const rawSegments = trimmedPattern
      .split(/[\\/]+/)
      .map((part) => part.trim())
      .filter(Boolean);

   return rawSegments.map((segment) => {
      if (/\{\{?\s*[^{}]+?\s*\}?\}/.test(segment)) {
         let hasAnyResolvedValue = false;
         const interpolated = segment
            .replace(/\{\{?\s*([^{}]+?)\s*\}?\}/g, (_match, rawToken: string) => {
               const resolved = resolveAttendantFolderField(attendant, rawToken, knownMetadataKeys);
               if (resolved.value) {
                  hasAnyResolvedValue = true;
               }
               return resolved.value;
            })
            .trim();

         if (!hasAnyResolvedValue || !interpolated) {
            return safeFallback;
         }

         return sanitizeFolderSegment(interpolated, safeFallback);
      }

      const fieldMatch = resolveAttendantFolderField(attendant, segment, knownMetadataKeys);
      if (fieldMatch.matched) {
         return fieldMatch.value ? sanitizeFolderSegment(fieldMatch.value, safeFallback) : safeFallback;
      }

      return sanitizeFolderSegment(segment, safeFallback);
   });
};

const resolveSubdirectoryHandle = async (
   rootHandle: FileSystemDirectoryHandleLike,
   segments: string[],
   cache: Map<string, FileSystemDirectoryHandleLike>,
): Promise<FileSystemDirectoryHandleLike> => {
   if (segments.length === 0) {
      return rootHandle;
   }

   let currentHandle = rootHandle;
   let currentPath = '';

   for (const segment of segments) {
      currentPath = currentPath ? `${currentPath}/${segment}` : segment;
      const cached = cache.get(currentPath);

      if (cached) {
         currentHandle = cached;
      } else {
         const nextHandle = await currentHandle.getDirectoryHandle(segment, { create: true });
         cache.set(currentPath, nextHandle);
         currentHandle = nextHandle;
      }
   }

   return currentHandle;
};

const triggerBrowserDownload = (blob: Blob, fileName: string) => {
   const url = URL.createObjectURL(blob);
   const link = document.createElement('a');
   link.href = url;
   link.download = fileName;
   document.body.appendChild(link);
   link.click();
   document.body.removeChild(link);
   window.setTimeout(() => URL.revokeObjectURL(url), 2000);
};

export function useLogic(properties: Types.Properties) {
   const { companyId, event = null, game = null, games = [], onClose } = properties;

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
   const batchAbortRef = useRef<AbortController | null>(null);

   const availableGames = useMemo(() => {
      const source = games.length > 0 ? games : game ? [game] : [];
      return source.filter((item) => item.game_type === 'LUCKY_DRAW');
   }, [game, games]);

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
      activeGameId: game?.id ?? availableGames[0]?.id ?? '',
      attendants: [],
      isLoadingAttendants: false,
      previewAttendantId: '',
      isBatchModalOpen: false,
      exportScope: 'ALL',
      exportFormat: 'jpeg',
      exportFolderPattern: '',
      exportEmptyFolderFallback: DEFAULT_EMPTY_FOLDER_FALLBACK,
      batchProgress: {
         isRunning: false,
         completed: 0,
         total: 0,
         currentLabel: '',
         etaSeconds: null,
         partsDownloaded: 0,
      },
   });

   const effectiveGameId = useMemo(() => {
      if (state.activeGameId && availableGames.some((item) => item.id === state.activeGameId)) {
         return state.activeGameId;
      }

      if (game?.id && availableGames.some((item) => item.id === game.id)) {
         return game.id;
      }

      return availableGames[0]?.id ?? '';
   }, [availableGames, game?.id, state.activeGameId]);

   const supportsDirectoryPicker = useMemo(() => {
      if (typeof window === 'undefined') {
         return false;
      }

      return typeof (window as unknown as FilePickerWindow).showDirectoryPicker === 'function';
   }, []);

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
      void preloadInvitationEditorFonts();
   }, []);

   useEffect(() => {
      const cache = localBlobUrlsRef.current;
      return () => {
         batchAbortRef.current?.abort();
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

   const loadAttendantsForGame = useCallback(
      async (targetGameId: string, signal?: AbortSignal) => {
         if (!targetGameId) {
            setState({
               attendants: [],
               previewAttendantId: '',
               isLoadingAttendants: false,
            });
            return;
         }

         setState({ isLoadingAttendants: true });

         const listResult = await useServicesGameLuckyDrawAttendantInvitationList({
            gameId: targetGameId,
            scope: 'ALL',
            signal,
         });

         if (signal?.aborted) {
            return;
         }

         if (listResult.error) {
            setState({
               attendants: [],
               isLoadingAttendants: false,
            });
            return;
         }

         const rows = listResult.data.attendants;
         setStateRaw((prev) => ({
            ...prev,
            attendants: rows,
            isLoadingAttendants: false,
            previewAttendantId:
               prev.previewAttendantId && rows.some((item) => item.id === prev.previewAttendantId)
                  ? prev.previewAttendantId
                  : (rows[0]?.id ?? ''),
         }));
      },
      [setState, setStateRaw],
   );

   useEffect(() => {
      const controller = new AbortController();
      void loadAttendantsForGame(effectiveGameId, controller.signal);

      return () => {
         controller.abort();
      };
   }, [effectiveGameId, loadAttendantsForGame]);

   const previewAttendant = useMemo(() => {
      if (!state.previewAttendantId) {
         return null;
      }

      return state.attendants.find((item) => item.id === state.previewAttendantId) ?? null;
   }, [state.attendants, state.previewAttendantId]);

   const scopeCounts = useMemo(() => {
      let notCheckedIn = 0;
      let emailPending = 0;

      for (const item of state.attendants) {
         if (!item.is_checked_in) {
            notCheckedIn += 1;
         }
         if (!item.email_status || item.email_status === 'NOT_SENT' || item.email_status === 'FAILED') {
            emailPending += 1;
         }
      }

      return {
         all: state.attendants.length,
         notCheckedIn,
         emailPending,
         singlePreview: previewAttendant || state.attendants[0] ? 1 : 0,
      };
   }, [previewAttendant, state.attendants]);

   const targetExportAttendants = useMemo(() => {
      if (state.exportScope === 'SINGLE_PREVIEW') {
         const target = previewAttendant ?? state.attendants[0] ?? null;
         return target ? [target] : [];
      }

      if (state.exportScope === 'NOT_CHECKED_IN') {
         return state.attendants.filter((item) => !item.is_checked_in);
      }

      if (state.exportScope === 'EMAIL_PENDING') {
         return state.attendants.filter(
            (item) => !item.email_status || item.email_status === 'NOT_SENT' || item.email_status === 'FAILED',
         );
      }

      return state.attendants;
   }, [previewAttendant, state.attendants, state.exportScope]);

   const hasDynamicLayers = useMemo(() => {
      return state.draft.layers.some(
         (layer) => layer.visible && (layer.kind === 'qr' || (layer.kind === 'text' && hasGuestVariables(layer.text))),
      );
   }, [state.draft.layers]);

   const hasQrLayer = useMemo(() => {
      return state.draft.layers.some((layer) => layer.visible && layer.kind === 'qr');
   }, [state.draft.layers]);

   const availableMetadataKeys = useMemo(() => {
      const seen = new Set<string>();
      const keys: string[] = [];

      for (const attendant of state.attendants) {
         const meta = getPlainMetadataObject(attendant.custom_metadata);
         if (!meta) {
            continue;
         }

         for (const rawKey of Object.keys(meta)) {
            const trimmed = rawKey.trim();
            if (!trimmed || trimmed === 'is_absent_forfeited') {
               continue;
            }
            if (!seen.has(trimmed)) {
               seen.add(trimmed);
               keys.push(trimmed);
            }
         }
      }

      return keys;
   }, [state.attendants]);

   const knownMetadataKeySet = useMemo(() => {
      return new Set<string>(availableMetadataKeys);
   }, [availableMetadataKeys]);

   const hasCustomFolderPattern = state.exportFolderPattern.trim().length > 0;

   const folderPreviewPath = useMemo(() => {
      const sampleAttendant = previewAttendant ?? targetExportAttendants[0] ?? state.attendants[0] ?? null;
      const extension: 'jpg' | 'png' = state.exportFormat === 'png' ? 'png' : 'jpg';
      const sampleFileName = sampleAttendant
         ? buildUniqueCardFileName(sampleAttendant, extension, new Set())
         : `VIP-001_nguyen-van-a.${extension}`;

      if (!state.exportFolderPattern.trim()) {
         return sampleFileName;
      }

      if (!sampleAttendant) {
         const rawParts = state.exportFolderPattern
            .split(/[\\/]+/)
            .map((part) => part.trim())
            .filter(Boolean);
         return [...rawParts, sampleFileName].join(' / ');
      }

      const resolvedSegments = resolveFolderSegmentsForAttendant(
         sampleAttendant,
         state.exportFolderPattern,
         state.exportEmptyFolderFallback,
         knownMetadataKeySet,
      );

      return [...resolvedSegments, sampleFileName].join(' / ');
   }, [
      knownMetadataKeySet,
      previewAttendant,
      state.attendants,
      state.exportEmptyFolderFallback,
      state.exportFolderPattern,
      state.exportFormat,
      targetExportAttendants,
   ]);

   const handleAppendFolderToken = useCallback(
      (token: string) => {
         setStateRaw((prev) => {
            const current = prev.exportFolderPattern.trim().replace(/\/+$/g, '');
            const nextPattern = current ? `${current}/${token}` : token;

            return {
               ...prev,
               exportFolderPattern: nextPattern,
            };
         });
      },
      [setStateRaw],
   );

   const handleApplyExampleFolderPattern = useCallback(() => {
      setState(DEFAULT_FOLDER_PATTERN_EXAMPLE, 'exportFolderPattern');
   }, [setState]);

   const handleClearFolderPattern = useCallback(() => {
      setState('', 'exportFolderPattern');
   }, [setState]);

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

   const handleAddQrLayer = useCallback(() => {
      const existingQr = state.draft.layers.find((layer) => layer.kind === 'qr');
      if (existingQr) {
         setStateRaw((prev) => ({
            ...prev,
            sidebarTab: 'layers',
            selectedLayerId: existingQr.id,
            draft: {
               ...prev.draft,
               layers: prev.draft.layers.map((item) =>
                  item.id === existingQr.id ? { ...item, visible: true } : item,
               ),
            },
         }));
         return;
      }

      const qrLayer = createQrLayer({
         canvasWidth: state.draft.width,
         canvasHeight: state.draft.height,
         name: translate('defaults.qr_layer_name'),
      });

      setStateRaw((prev) => ({
         ...prev,
         sidebarTab: 'layers',
         selectedLayerId: qrLayer.id,
         draft: {
            ...prev.draft,
            layers: [...prev.draft.layers, qrLayer],
         },
      }));
   }, [setStateRaw, state.draft.height, state.draft.layers, state.draft.width, translate]);

   const handleInsertTokenIntoSelectedText = useCallback(
      (token: string) => {
         if (!selectedLayer || selectedLayer.kind !== 'text') {
            return;
         }

         updateLayerById(selectedLayer.id, (layer) => {
            if (layer.kind !== 'text') {
               return layer;
            }

            const sep = layer.text && !/\s$/.test(layer.text) ? ' ' : '';
            return {
               ...layer,
               text: `${layer.text}${sep}${token}`,
            };
         });
      },
      [selectedLayer, updateLayerById],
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
      [
         companyId,
         resolveAssetUrl,
         resolveErrorMessage,
         setState,
         setStateRaw,
         state.draft,
         state.isSaving,
         translate,
         uploadAssetBlob,
      ],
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
            attendant: previewAttendant,
            resolveUrl: resolveAssetUrl,
         });
         const guestSuffix = previewAttendant ? `-${sanitizeTicketPart(previewAttendant.ticket_code)}` : '';
         const fileName = `${slugifyFileName(state.draft.name)}${guestSuffix}-${state.draft.width}x${state.draft.height}.png`;
         triggerBrowserDownload(blob, fileName);

         toast.success(translate('toast.exported'));
      } catch {
         toast.error(translate('toast.export_failed'));
      } finally {
         setState({ isExporting: false });
      }
   }, [companyId, previewAttendant, resolveAssetUrl, setState, state.draft, state.isExporting, translate]);

   const handlePrint = useCallback(async () => {
      if (state.isExporting) {
         return;
      }

      setState({ isExporting: true });
      try {
         const blob = await exportDraftPngBlob({
            companyId,
            draft: state.draft,
            attendant: previewAttendant,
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
   }, [companyId, previewAttendant, resolveAssetUrl, setState, state.draft, state.isExporting, translate]);

   const handleOpenBatchModal = useCallback(() => {
      setState({
         isBatchModalOpen: true,
      });
   }, [setState]);

   const handleCloseBatchModal = useCallback(() => {
      if (state.batchProgress.isRunning) {
         return;
      }

      setState({
         isBatchModalOpen: false,
      });
   }, [setState, state.batchProgress.isRunning]);

   const handleCancelBatchExport = useCallback(() => {
      batchAbortRef.current?.abort();
   }, []);

   const handleSelectExportGame = useCallback(
      (nextGameId: string) => {
         setState({
            activeGameId: nextGameId,
            previewAttendantId: '',
         });
      },
      [setState],
   );

   const handleRefreshAttendants = useCallback(() => {
      if (!effectiveGameId || state.isLoadingAttendants) {
         return;
      }

      void loadAttendantsForGame(effectiveGameId);
   }, [effectiveGameId, loadAttendantsForGame, state.isLoadingAttendants]);

   const handleStartBatchExport = useCallback(
      async (outputMode: Types.BatchOutputMode) => {
         if (state.batchProgress.isRunning || targetExportAttendants.length === 0) {
            return;
         }

         const targets = targetExportAttendants;
         const extension: 'jpg' | 'png' = state.exportFormat === 'png' ? 'png' : 'jpg';
         const baseSlug = slugifyFileName(state.draft.name);

         // Fast path: 1 single attendant with no folder hierarchy -> direct single-image download
         if (targets.length === 1 && !state.exportFolderPattern.trim()) {
            const singleGuest = targets[0];
            setState({
               batchProgress: {
                  isRunning: true,
                  completed: 0,
                  total: 1,
                  currentLabel: `${singleGuest.ticket_code} — ${singleGuest.full_name}`,
                  etaSeconds: null,
                  partsDownloaded: 0,
               },
            });

            try {
               const blob = await exportDraftImageBlob({
                  companyId,
                  draft: state.draft,
                  format: state.exportFormat,
                  attendant: singleGuest,
                  resolveUrl: resolveAssetUrl,
               });
               const fileName = buildUniqueCardFileName(singleGuest, extension, new Set());
               triggerBrowserDownload(blob, fileName);
               toast.success(translate('batch.toast_success', { count: 1 }));
            } catch {
               toast.error(translate('toast.export_failed'));
            } finally {
               setState({
                  batchProgress: {
                     isRunning: false,
                     completed: 0,
                     total: 0,
                     currentLabel: '',
                     etaSeconds: null,
                     partsDownloaded: 0,
                  },
               });
            }
            return;
         }

         const pickerWin = window as unknown as FilePickerWindow;
         let dirHandle: FileSystemDirectoryHandleLike | null = null;
         let streamedZipWritable: FileSystemWritableLike | null = null;

         if (outputMode === 'folder') {
            if (typeof pickerWin.showDirectoryPicker !== 'function') {
               toast.error(translate('batch.folder_unsupported'));
               return;
            }

            try {
               dirHandle = await pickerWin.showDirectoryPicker({ mode: 'readwrite' });
            } catch (err) {
               if (isUserPickerAbort(err)) {
                  return;
               }
               toast.error(translate('batch.folder_permission_denied'));
               return;
            }
         } else {
            const canStreamSingleZip =
               typeof pickerWin.showSaveFilePicker === 'function' &&
               !(state.exportFormat === 'png' && targets.length > 1200);

            if (canStreamSingleZip && pickerWin.showSaveFilePicker) {
               try {
                  const saveHandle = await pickerWin.showSaveFilePicker({
                     suggestedName: `${baseSlug}-${targets.length}-cards.zip`,
                     types: [
                        {
                           description: 'ZIP Archive',
                           accept: { 'application/zip': ['.zip'] },
                        },
                     ],
                  });
                  streamedZipWritable = await saveHandle.createWritable();
               } catch (err) {
                  if (isUserPickerAbort(err)) {
                     return;
                  }
                  streamedZipWritable = null;
               }
            }
         }

         const abortController = new AbortController();
         batchAbortRef.current = abortController;

         setState({
            batchProgress: {
               isRunning: true,
               completed: 0,
               total: targets.length,
               currentLabel: '',
               etaSeconds: null,
               partsDownloaded: 0,
            },
         });

         let renderer: Awaited<ReturnType<typeof createPreparedBatchRenderer>> | null = null;
         let completedCount = 0;
         let partsDownloaded = 0;
         const startedAt = performance.now();
         const usedPaths = new Set<string>();
         const dirHandleCache = new Map<string, FileSystemDirectoryHandleLike>();

         try {
            renderer = await createPreparedBatchRenderer({
               companyId,
               draft: state.draft,
               format: state.exportFormat,
               resolveUrl: resolveAssetUrl,
            });

            if (outputMode === 'folder' && dirHandle) {
               for (let i = 0; i < targets.length; i += 1) {
                  if (abortController.signal.aborted) {
                     break;
                  }

                  const guest = targets[i];
                  const folderSegments = resolveFolderSegmentsForAttendant(
                     guest,
                     state.exportFolderPattern,
                     state.exportEmptyFolderFallback,
                     knownMetadataKeySet,
                  );
                  const folderPrefix = folderSegments.length > 0 ? `${folderSegments.join('/')}/` : '';
                  const fileName = buildUniqueCardFileName(guest, extension, usedPaths, folderPrefix);
                  const cardBlob = await renderer.renderCardBlob(guest);
                  const targetSubdir = await resolveSubdirectoryHandle(dirHandle, folderSegments, dirHandleCache);
                  const fileHandle = await targetSubdir.getFileHandle(fileName, { create: true });
                  const writable = await fileHandle.createWritable();
                  await writable.write(cardBlob);
                  await writable.close();

                  completedCount = i + 1;

                  if (completedCount % 3 === 0 || completedCount === targets.length) {
                     const elapsedSec = (performance.now() - startedAt) / 1000;
                     const avgPerCard = elapsedSec / completedCount;
                     const remainingCards = targets.length - completedCount;

                     setState({
                        batchProgress: {
                           isRunning: true,
                           completed: completedCount,
                           total: targets.length,
                           currentLabel: `${folderPrefix}${guest.ticket_code} — ${guest.full_name}`,
                           etaSeconds: Math.max(1, Math.round(avgPerCard * remainingCards)),
                           partsDownloaded: 0,
                        },
                     });
                     await new Promise((resolve) => window.setTimeout(resolve, 0));
                  }
               }
            } else if (streamedZipWritable) {
               const activeWritable = streamedZipWritable;
               const zipWriter = createZipStreamWriter(async (chunk) => {
                  await activeWritable.write(chunk);
               });

               try {
                  for (let i = 0; i < targets.length; i += 1) {
                     if (abortController.signal.aborted || zipWriter.getBytesWritten() >= MAX_BYTES_PER_ZIP_PART) {
                        break;
                     }

                     const guest = targets[i];
                     const folderSegments = resolveFolderSegmentsForAttendant(
                        guest,
                        state.exportFolderPattern,
                        state.exportEmptyFolderFallback,
                        knownMetadataKeySet,
                     );
                     const folderPrefix = folderSegments.length > 0 ? `${folderSegments.join('/')}/` : '';
                     const fileName = buildUniqueCardFileName(guest, extension, usedPaths, folderPrefix);
                     const zipEntryPath = `${folderPrefix}${fileName}`;
                     const cardBlob = await renderer.renderCardBlob(guest);
                     const bytes = new Uint8Array(await cardBlob.arrayBuffer());
                     await zipWriter.addFile(zipEntryPath, bytes);

                     completedCount = i + 1;

                     if (completedCount % 3 === 0 || completedCount === targets.length) {
                        const elapsedSec = (performance.now() - startedAt) / 1000;
                        const avgPerCard = elapsedSec / completedCount;
                        const remainingCards = targets.length - completedCount;

                        setState({
                           batchProgress: {
                              isRunning: true,
                              completed: completedCount,
                              total: targets.length,
                              currentLabel: `${folderPrefix}${guest.ticket_code} — ${guest.full_name}`,
                              etaSeconds: Math.max(1, Math.round(avgPerCard * remainingCards)),
                              partsDownloaded: 1,
                           },
                        });
                        await new Promise((resolve) => window.setTimeout(resolve, 0));
                     }
                  }

                  await zipWriter.finalize();
               } finally {
                  await activeWritable.close();
               }
            } else {
               const totalParts = Math.ceil(targets.length / MAX_CARDS_PER_MEMORY_ZIP);

               for (let partIdx = 0; partIdx < totalParts; partIdx += 1) {
                  if (abortController.signal.aborted) {
                     break;
                  }

                  const sliceStart = partIdx * MAX_CARDS_PER_MEMORY_ZIP;
                  const sliceEnd = Math.min(targets.length, sliceStart + MAX_CARDS_PER_MEMORY_ZIP);
                  const chunks: BlobPart[] = [];
                  const zipWriter = createZipStreamWriter((chunk) => {
                     chunks.push(new Uint8Array(chunk));
                  });

                  for (let i = sliceStart; i < sliceEnd; i += 1) {
                     if (abortController.signal.aborted) {
                        break;
                     }

                     const guest = targets[i];
                     const folderSegments = resolveFolderSegmentsForAttendant(
                        guest,
                        state.exportFolderPattern,
                        state.exportEmptyFolderFallback,
                        knownMetadataKeySet,
                     );
                     const folderPrefix = folderSegments.length > 0 ? `${folderSegments.join('/')}/` : '';
                     const fileName = buildUniqueCardFileName(guest, extension, usedPaths, folderPrefix);
                     const zipEntryPath = `${folderPrefix}${fileName}`;
                     const cardBlob = await renderer.renderCardBlob(guest);
                     const bytes = new Uint8Array(await cardBlob.arrayBuffer());
                     await zipWriter.addFile(zipEntryPath, bytes);

                     completedCount = i + 1;

                     if (completedCount % 3 === 0 || completedCount === sliceEnd) {
                        const elapsedSec = (performance.now() - startedAt) / 1000;
                        const avgPerCard = elapsedSec / completedCount;
                        const remainingCards = targets.length - completedCount;

                        setState({
                           batchProgress: {
                              isRunning: true,
                              completed: completedCount,
                              total: targets.length,
                              currentLabel: `${folderPrefix}${guest.ticket_code} — ${guest.full_name}`,
                              etaSeconds: Math.max(1, Math.round(avgPerCard * remainingCards)),
                              partsDownloaded,
                           },
                        });
                        await new Promise((resolve) => window.setTimeout(resolve, 0));
                     }
                  }

                  if (zipWriter.getFileCount() > 0) {
                     await zipWriter.finalize();
                     const zipBlob = new Blob(chunks, { type: 'application/zip' });
                     chunks.length = 0;
                     partsDownloaded += 1;

                     const zipFileName =
                        totalParts > 1
                           ? `${baseSlug}-part-${String(partIdx + 1).padStart(2, '0')}-of-${String(totalParts).padStart(2, '0')}.zip`
                           : `${baseSlug}-${completedCount}-cards.zip`;

                     triggerBrowserDownload(zipBlob, zipFileName);
                     await new Promise((resolve) => window.setTimeout(resolve, 250));
                  }
               }
            }

            if (abortController.signal.aborted) {
               toast.info(translate('batch.toast_cancelled', { count: completedCount }));
            } else {
               toast.success(translate('batch.toast_success', { count: completedCount }));
            }
         } catch {
            toast.error(translate('toast.export_failed'));
         } finally {
            renderer?.dispose();
            batchAbortRef.current = null;
            setState({
               batchProgress: {
                  isRunning: false,
                  completed: 0,
                  total: 0,
                  currentLabel: '',
                  etaSeconds: null,
                  partsDownloaded: 0,
               },
            });
         }
      },
      [
         companyId,
         knownMetadataKeySet,
         resolveAssetUrl,
         setState,
         state.batchProgress.isRunning,
         state.draft,
         state.exportEmptyFolderFallback,
         state.exportFolderPattern,
         state.exportFormat,
         targetExportAttendants,
         translate,
      ],
   );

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

         const prefix = source.kind === 'image' ? 'img' : source.kind === 'qr' ? 'qr' : 'txt';
         const cloned: Types.Layer = {
            ...source,
            id: createLayerId(prefix),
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
            layer.kind === 'image'
               ? layer.height
               : layer.kind === 'qr'
                 ? getQrLayerTotalHeight(layer)
                 : Math.round(layerEl.offsetHeight || layer.fontSize * 1.5);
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
         const startH = layer.kind === 'image' || layer.kind === 'qr' ? layer.height : 0;
         const aspectRatio =
            layer.kind === 'image' ? layer.width / Math.max(1, layer.height) : 1;
         const scale = displayScale || 0.25;

         const onMove = (moveEvent: PointerEvent) => {
            const dx = (moveEvent.clientX - startClientX) / scale;
            const dy = (moveEvent.clientY - startClientY) / scale;

            if (layer.kind === 'qr') {
               const delta = Math.abs(dx) >= Math.abs(dy) ? dx : dy;
               const nextSize = Math.max(60, Math.min(4000, Math.round(startW + delta)));

               updateLayerById(layer.id, (item) =>
                  item.kind === 'qr' ? { ...item, width: nextSize, height: nextSize } : item,
               );
               return;
            }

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

            const approxH =
               layer.kind === 'image'
                  ? layer.height
                  : layer.kind === 'qr'
                    ? getQrLayerTotalHeight(layer)
                    : Math.round(layer.fontSize * layer.lineHeight);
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
         if (state.isBatchModalOpen) {
            return;
         }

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
   }, [handleDeleteSelectedLayer, selectedLayer, state.isBatchModalOpen, updateLayerById]);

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

   const previewQrPayload = previewAttendant?.qr_code_payload?.trim() || SAMPLE_QR_PAYLOAD;
   const previewTicketCode = previewAttendant?.ticket_code?.trim() || SAMPLE_TICKET_CODE;

   const resolveStageQrSvgUrl = useCallback(
      (foregroundColor: string) => {
         return buildQrSvgDataUrl(previewQrPayload, foregroundColor);
      },
      [previewQrPayload],
   );

   const resolveStageText = useCallback(
      (rawText: string) => {
         return interpolateGuestText(rawText, previewAttendant);
      },
      [previewAttendant],
   );

   return {
      stageViewportRef,
      imageInputRef,
      bgImageInputRef,
      replaceImageInputRef,
      state,
      param: {
         event,
         availableGames,
         effectiveGameId,
         previewAttendant,
         previewTicketCode,
         scopeCounts,
         targetExportCount: targetExportAttendants.length,
         hasDynamicLayers,
         hasQrLayer,
         hasCustomFolderPattern,
         folderPreviewPath,
         folderFieldChips: BATCH_FOLDER_CHIPS,
         availableMetadataKeys,
         supportsDirectoryPicker,
         formattedEventStartTime,
         displayScale,
         selectedLayer,
         activePresetId,
         presets: CANVAS_PRESETS,
         fontOptions: FONT_FAMILY_OPTIONS,
         weightOptions: FONT_WEIGHT_OPTIONS,
         zoomOptions: ZOOM_OPTIONS,
         guestVariableChips: GUEST_VARIABLE_CHIPS,
         orderedLayersTopFirst: [...state.draft.layers].reverse(),
      },
      func: {
         translate,
         setState,
         updateDraft,
         updateLayerById,
         resolveAssetUrl,
         resolveFontFamily: resolveRenderedFontFamily,
         resolveStageQrSvgUrl,
         resolveStageText,
         importImageFile,
         handleAddTextLayer,
         handleAddQrLayer,
         handleInsertTokenIntoSelectedText,
         handleNewDraft,
         handleLoadTemplate,
         handleSaveTemplate,
         handleDeleteTemplate,
         handleExportPng,
         handlePrint,
         handleOpenBatchModal,
         handleCloseBatchModal,
         handleCancelBatchExport,
         handleSelectExportGame,
         handleRefreshAttendants,
         handleAppendFolderToken,
         handleApplyExampleFolderPattern,
         handleClearFolderPattern,
         handleStartBatchExport,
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
