import { useTransition } from 'react';
import { toast } from 'sonner';

import { useDeepState } from '@admin-web/hooks/deep-state';
import { useTranslate } from '@admin-web/locale';
import { useServicesGameLuckyDrawAttendantUpdateCsv } from '@admin-web/services/game-lucky-draw/attendant-update-csv';
import { downloadCsvFile, parseCsv, stringifyCsv } from '@admin-web/utilities/csv';

import { PREVIEW_LIMIT, SAMPLE_UPDATE_CSV_ROWS } from './constants';

import type * as Types from './type';

export function useLogic(properties: Types.Properties) {
   const { gameId, onSuccess, onCancel } = properties;

   const [isPending, startTransition] = useTransition();

   const { translate } = useTranslate({
      prefix: 'features.lucky_draw.attendant_update_csv',
   });

   const { translate: translateRoot } = useTranslate({
      prefix: '',
   });

   const [state, setState, , resetState] = useDeepState<Types.State>({
      fileName: '',
      csvContent: '',
      headers: [],
      previewRows: [],
      totalRows: 0,
      isDragOver: false,
      summary: null,
   });

   const processFile = async (file: File) => {
      if (!file.name.toLowerCase().endsWith('.csv') && file.type !== 'text/csv') {
         toast.error(translate('toast.invalid_file_type'));
         return;
      }

      const content = await file.text();
      const parsed = parseCsv(content);

      if (parsed.headers.length === 0 || parsed.rows.length === 0) {
         toast.error(translate('toast.empty_file'));
         return;
      }

      setState({
         fileName: file.name,
         csvContent: content,
         headers: parsed.headers,
         previewRows: parsed.rows.slice(0, PREVIEW_LIMIT),
         totalRows: parsed.rows.length,
         isDragOver: false,
         summary: null,
      });
   };

   const handleFileChange: Types.HandleFileChange = (event) => {
      const file = event.target.files?.[0];

      if (file) {
         void processFile(file);
      }

      event.target.value = '';
   };

   const handleDragOver: Types.HandleDragEvent = (event) => {
      event.preventDefault();
      setState(true, 'isDragOver');
   };

   const handleDragLeave: Types.HandleDragEvent = (event) => {
      event.preventDefault();
      setState(false, 'isDragOver');
   };

   const handleDrop: Types.HandleDragEvent = (event) => {
      event.preventDefault();
      setState(false, 'isDragOver');

      const file = event.dataTransfer.files?.[0];
      if (file) {
         void processFile(file);
      }
   };

   const handleDownloadTemplate = () => {
      const sampleCsv = stringifyCsv(SAMPLE_UPDATE_CSV_ROWS, [
         { header: 'ticket_code', getValue: (row) => row.ticket_code },
         { header: 'salutation', getValue: (row) => row.salutation },
         { header: 'full_name', getValue: (row) => row.full_name },
         { header: 'citizen_id', getValue: (row) => row.citizen_id },
         { header: 'email', getValue: (row) => row.email },
         { header: 'phone', getValue: (row) => row.phone },
         { header: 'company_name', getValue: (row) => row.company_name },
         { header: 'group_name', getValue: (row) => row.group_name },
         { header: 'department', getValue: (row) => row.department },
         { header: 'representative_salutation', getValue: (row) => row.representative_salutation },
         { header: 'representative', getValue: (row) => row.representative },
         { header: 'representative_phone', getValue: (row) => row.representative_phone },
         { header: 'sale_in_charge', getValue: (row) => row.sale_in_charge },
         { header: 'accommodation', getValue: (row) => row.accommodation },
         { header: 'is_draw_eligible', getValue: (row) => row.is_draw_eligible },
         { header: 'is_checked_in', getValue: (row) => row.is_checked_in },
         { header: 'check_in_method', getValue: (row) => row.check_in_method },
         { header: 'checked_in_at', getValue: (row) => row.checked_in_at },
      ]);

      downloadCsvFile(sampleCsv, 'lucky-draw-attendants-update-template.csv');
   };

   const handleClearFile = () => {
      resetState();
   };

   const handleUpdate = () => {
      if (!state.csvContent || isPending) {
         return;
      }

      startTransition(async () => {
         const updateResult = await useServicesGameLuckyDrawAttendantUpdateCsv({
            gameId,
            csvContent: state.csvContent,
         });

         if (updateResult.error) {
            const localizedError = updateResult.message.startsWith('services.')
               ? translateRoot(updateResult.message)
               : updateResult.message;

            toast.error(localizedError);
            return;
         }

         const summary = updateResult.data;
         setState({ summary });

         toast.success(
            translate('toast.update_success', {
               updated: summary.updatedCount,
            }),
         );

         onSuccess?.(summary);

         if (summary.skippedCount === 0) {
            resetState();
            onCancel?.();
         }
      });
   };

   const handleClose = () => {
      resetState();
      onCancel?.();
   };

   return {
      state,
      param: {
         isPending,
         isUpdateDisabled: isPending || !state.csvContent || state.totalRows === 0,
      },
      func: {
         translate,
         handleFileChange,
         handleDragOver,
         handleDragLeave,
         handleDrop,
         handleDownloadTemplate,
         handleClearFile,
         handleUpdate,
         onCancel: handleClose,
      },
   };
}
