import { useCallback, useEffect, useMemo } from 'react';
import { toast } from 'sonner';

import { useDeepState } from '@admin-web/hooks/deep-state';
import { useTranslate } from '@admin-web/locale';
import { useServicesGameLuckyDrawAttendantMetadataKeys } from '@admin-web/services/game-lucky-draw/attendant-metadata-keys';
import { downloadCsvFile } from '@admin-web/utilities/csv';

import {
   getBasicColumnsForMode,
   getExportEndpointForMode,
   getStandardColumnsForMode,
} from './constants';

import type * as Types from './type';

export function useLogic(properties: Types.Properties) {
   const { gameId, mode, onCancel, onSuccess } = properties;

   const { translate } = useTranslate({
      prefix: 'features.lucky_draw.csv_export_modal',
   });

   const { translate: translateRoot } = useTranslate({
      prefix: '',
   });

   const standardColumns = useMemo(() => getStandardColumnsForMode(mode), [mode]);

   const [state, setState, setStateRaw] = useDeepState<Types.State>({
      selectedColumns: standardColumns.map((col) => col.key),
      availableMetadataKeys: [],
      selectedMetadataKeys: [],
      rowsWithMetadataCount: 0,
      isLoadingMetadata: Boolean(gameId),
      customMetadataKeyInput: '',
      isExporting: false,
   });

   const resolveErrorMessage = useCallback(
      (message: string) => {
         return message.startsWith('services.') ? translateRoot(message) : message;
      },
      [translateRoot],
   );

   const fetchMetadataKeys = useCallback(
      async (signal?: AbortSignal, preserveSelection = false) => {
         if (!gameId) {
            return;
         }

         const result = await useServicesGameLuckyDrawAttendantMetadataKeys({
            gameId,
            signal,
         });

         if (signal?.aborted) {
            return;
         }

         if (result.error) {
            setState({
               isLoadingMetadata: false,
            });
            return;
         }

         const discoveredKeys = result.data.metadataKeys;

         setStateRaw((prev) => {
            const mergedAvailable = [...discoveredKeys];

            for (const existingKey of prev.availableMetadataKeys) {
               if (!mergedAvailable.includes(existingKey)) {
                  mergedAvailable.push(existingKey);
               }
            }

            const nextSelected = preserveSelection
               ? prev.selectedMetadataKeys.filter((key) => mergedAvailable.includes(key))
               : mergedAvailable;

            return {
               ...prev,
               availableMetadataKeys: mergedAvailable,
               selectedMetadataKeys: nextSelected,
               rowsWithMetadataCount: result.data.rowsWithMetadataCount,
               isLoadingMetadata: false,
            };
         });
      },
      [gameId, setState, setStateRaw],
   );

   useEffect(() => {
      const controller = new AbortController();
      void fetchMetadataKeys(controller.signal, false);

      return () => {
         controller.abort();
      };
   }, [fetchMetadataKeys]);

   const handleRefreshMetadataKeys = useCallback(() => {
      if (!gameId || state.isLoadingMetadata) {
         return;
      }

      setState({ isLoadingMetadata: true });
      void fetchMetadataKeys(undefined, true);
   }, [fetchMetadataKeys, gameId, setState, state.isLoadingMetadata]);

   const selectedStandardSet = useMemo(() => new Set(state.selectedColumns), [state.selectedColumns]);
   const selectedMetadataSet = useMemo(() => new Set(state.selectedMetadataKeys), [state.selectedMetadataKeys]);

   const handleToggleStandardColumn = useCallback(
      (columnKey: string) => {
         setStateRaw((prev) => {
            const exists = prev.selectedColumns.includes(columnKey);
            const nextSelected = exists
               ? prev.selectedColumns.filter((key) => key !== columnKey)
               : [...prev.selectedColumns, columnKey];

            return {
               ...prev,
               selectedColumns: nextSelected,
            };
         });
      },
      [setStateRaw],
   );

   const handleSelectAllStandard = useCallback(() => {
      setState(
         standardColumns.map((col) => col.key),
         'selectedColumns',
      );
   }, [setState, standardColumns]);

   const handleSelectBasicStandard = useCallback(() => {
      setState([...getBasicColumnsForMode(mode)], 'selectedColumns');
   }, [mode, setState]);

   const handleClearAllStandard = useCallback(() => {
      setState([], 'selectedColumns');
   }, [setState]);

   const handleToggleMetadataKey = useCallback(
      (metaKey: string) => {
         setStateRaw((prev) => {
            const exists = prev.selectedMetadataKeys.includes(metaKey);
            const nextSelected = exists
               ? prev.selectedMetadataKeys.filter((key) => key !== metaKey)
               : [...prev.selectedMetadataKeys, metaKey];

            return {
               ...prev,
               selectedMetadataKeys: nextSelected,
            };
         });
      },
      [setStateRaw],
   );

   const handleSelectAllMetadata = useCallback(() => {
      setState([...state.availableMetadataKeys], 'selectedMetadataKeys');
   }, [setState, state.availableMetadataKeys]);

   const handleClearAllMetadata = useCallback(() => {
      setState([], 'selectedMetadataKeys');
   }, [setState]);

   const handleAddCustomMetadataKey = useCallback(() => {
      const trimmed = state.customMetadataKeyInput.trim();
      if (!trimmed) {
         return;
      }

      setStateRaw((prev) => {
         const nextAvailable = prev.availableMetadataKeys.includes(trimmed)
            ? prev.availableMetadataKeys
            : [...prev.availableMetadataKeys, trimmed];
         const nextSelected = prev.selectedMetadataKeys.includes(trimmed)
            ? prev.selectedMetadataKeys
            : [...prev.selectedMetadataKeys, trimmed];

         return {
            ...prev,
            availableMetadataKeys: nextAvailable,
            selectedMetadataKeys: nextSelected,
            customMetadataKeyInput: '',
         };
      });
   }, [setStateRaw, state.customMetadataKeyInput]);

   const totalSelectedColumnsCount = state.selectedColumns.length + state.selectedMetadataKeys.length;

   const handleExportCsv = useCallback(async () => {
      if (state.isExporting || !gameId || totalSelectedColumnsCount === 0) {
         return;
      }

      setState({ isExporting: true });

      try {
         const orderedStandardKeys = standardColumns
            .map((col) => col.key)
            .filter((key) => selectedStandardSet.has(key));
         const orderedMetadataKeys = state.availableMetadataKeys.filter((key) => selectedMetadataSet.has(key));

         const response = await fetch(getExportEndpointForMode(mode), {
            method: 'POST',
            headers: {
               'Content-Type': 'application/json',
            },
            body: JSON.stringify({
               gameId,
               columns: orderedStandardKeys,
               metadataKeys: orderedMetadataKeys,
            }),
            cache: 'no-store',
         });

         if (!response.ok) {
            const payload = (await response.json().catch(() => null)) as { message?: string } | null;
            const errorMessage = payload?.message
               ? resolveErrorMessage(payload.message)
               : translate('toast.export_failed');

            toast.error(errorMessage);
            return;
         }

         const totalCountHeader = response.headers.get('X-Total-Count');
         const totalCount = totalCountHeader !== null ? Number(totalCountHeader) : 0;

         if (totalCount === 0) {
            toast.info(translate(`toast.empty_${mode}`));
            return;
         }

         const csvContent = await response.text();
         const contentDisposition = response.headers.get('Content-Disposition') ?? '';
         const fileNameMatch = /filename="([^"]+)"/i.exec(contentDisposition);
         const fallbackPrefix = mode === 'winners' ? 'winners' : 'attendants';
         const fileName =
            response.headers.get('X-Export-Filename') ||
            fileNameMatch?.[1] ||
            `${fallbackPrefix}-${new Date().toISOString().slice(0, 10)}.csv`;

         downloadCsvFile(csvContent, fileName);
         toast.success(
            translate(`toast.success_${mode}`, {
               count: totalCount,
               columns: totalSelectedColumnsCount,
            }),
         );

         onSuccess?.(totalCount);
         onCancel?.();
      } catch {
         toast.error(translate('toast.export_failed'));
      } finally {
         setState({ isExporting: false });
      }
   }, [
      gameId,
      mode,
      onCancel,
      onSuccess,
      resolveErrorMessage,
      selectedMetadataSet,
      selectedStandardSet,
      setState,
      standardColumns,
      state.availableMetadataKeys,
      state.isExporting,
      totalSelectedColumnsCount,
      translate,
   ]);

   return {
      state,
      param: {
         mode,
         standardColumns,
         selectedStandardSet,
         selectedMetadataSet,
         totalSelectedColumnsCount,
         isExportDisabled: state.isExporting || totalSelectedColumnsCount === 0,
      },
      func: {
         translate,
         setState,
         handleToggleStandardColumn,
         handleSelectAllStandard,
         handleSelectBasicStandard,
         handleClearAllStandard,
         handleToggleMetadataKey,
         handleSelectAllMetadata,
         handleClearAllMetadata,
         handleRefreshMetadataKeys,
         handleAddCustomMetadataKey,
         handleExportCsv,
         onCancel,
      },
   };
}
