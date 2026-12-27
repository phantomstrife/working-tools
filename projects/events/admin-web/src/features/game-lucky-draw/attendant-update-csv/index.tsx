'use client';

import { Download, FileSpreadsheet, UploadCloud } from 'lucide-react';

import { useLogic } from './use-logic';
import { useStyle } from './use-style';

import type * as Types from './type';

export const AttendantUpdateCsv: AdminWeb.Component<Types.Properties> = (properties) => {
   const { state, param, func } = useLogic(properties);
   const { root, content, guide, dropzone, file_bar, preview, summary, footer } = useStyle;

   return (
      <div className={root}>
         <div className={content}>
            <div className={guide.wrapper}>
               <div className={guide.text_group}>
                  <p className={guide.text}>
                     {func.translate('guide_prefix')} <span className={guide.code}>ticket_code</span> (
                     {func.translate('guide_optional')}:{' '}
                     <span className={guide.code}>
                        salutation, full_name, citizen_id, email, phone, company_name, group_name, department,
                        representative_salutation, representative, representative_phone, sale_in_charge, accommodation,
                        is_draw_eligible, is_checked_in, check_in_method, checked_in_at
                     </span>
                     )
                  </p>
                  <p className={guide.hint}>{func.translate('guide_hint')}</p>
               </div>
               <button
                  type="button"
                  onClick={func.handleDownloadTemplate}
                  className={guide.template_button}
               >
                  <Download className={guide.icon} />
                  {func.translate('actions.download_template')}
               </button>
            </div>

            {!state.fileName ? (
               <label
                  htmlFor="attendant-csv-update-file-input"
                  className={dropzone.wrapper({ isDragOver: state.isDragOver })}
                  onDragOver={func.handleDragOver}
                  onDragLeave={func.handleDragLeave}
                  onDrop={func.handleDrop}
               >
                  <input
                     id="attendant-csv-update-file-input"
                     type="file"
                     accept=".csv,text/csv"
                     className={dropzone.hidden_input}
                     onChange={func.handleFileChange}
                  />
                  <UploadCloud className={dropzone.icon} />
                  <span className={dropzone.title}>{func.translate('dropzone.title')}</span>
                  <span className={dropzone.subtitle}>{func.translate('dropzone.subtitle')}</span>
               </label>
            ) : (
               <div className={file_bar.wrapper}>
                  <div className={file_bar.info}>
                     <FileSpreadsheet className={file_bar.icon} />
                     <span className={file_bar.name}>{state.fileName}</span>
                     <span className={file_bar.count}>
                        ({func.translate('file.rows_detected', { count: state.totalRows })})
                     </span>
                  </div>
                  <button
                     type="button"
                     disabled={param.isPending}
                     onClick={func.handleClearFile}
                     className={file_bar.remove_button}
                  >
                     {func.translate('actions.change_file')}
                  </button>
               </div>
            )}

            {state.previewRows.length > 0 && (
               <div className={preview.wrapper}>
                  <span className={preview.title}>
                     {func.translate('preview.title', { count: state.previewRows.length })}
                  </span>
                  <div className={preview.scroll}>
                     <table className={preview.table}>
                        <thead>
                           <tr>
                              {state.headers.map((header) => (
                                 <th
                                    key={`csv-update-preview-header-${header}`}
                                    className={preview.th}
                                 >
                                    {header}
                                 </th>
                              ))}
                           </tr>
                        </thead>
                        <tbody>
                           {state.previewRows.map((row, rowIndex) => (
                              <tr key={`csv-update-preview-row-${rowIndex}`}>
                                 {state.headers.map((header) => (
                                    <td
                                       key={`csv-update-preview-cell-${rowIndex}-${header}`}
                                       className={preview.td}
                                    >
                                       {row[header] || '—'}
                                    </td>
                                 ))}
                              </tr>
                           ))}
                        </tbody>
                     </table>
                  </div>
               </div>
            )}

            {state.summary && state.summary.skippedCount > 0 && (
               <div className={summary.wrapper}>
                  <span className={summary.stats}>
                     {func.translate('summary.result', {
                        updated: state.summary.updatedCount,
                        skipped: state.summary.skippedCount,
                     })}
                  </span>
                  <div className={summary.error_list}>
                     {state.summary.errors.map((err, idx) => (
                        <span key={`csv-update-err-${idx}`}>
                           • {func.translate('summary.row_prefix', { row: err.row })}
                           {err.ticket_code ? ` (${err.ticket_code})` : ''}:{' '}
                           {func.translate(`summary.reasons.${err.reason}`)}
                        </span>
                     ))}
                  </div>
               </div>
            )}
         </div>

         <div className={footer.wrapper}>
            {func.onCancel && (
               <button
                  type="button"
                  disabled={param.isPending}
                  className={footer.cancel_button}
                  onClick={func.onCancel}
               >
                  {func.translate('actions.close')}
               </button>
            )}
            <button
               type="button"
               disabled={param.isUpdateDisabled}
               className={footer.submit_button({ disabled: param.isUpdateDisabled })}
               onClick={func.handleUpdate}
            >
               {func.translate(`actions.updating_${param.isPending}`)}
            </button>
         </div>
      </div>
   );
};
