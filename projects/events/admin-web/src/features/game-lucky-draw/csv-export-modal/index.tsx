'use client';

import { Download, Plus, RefreshCw } from 'lucide-react';

import { useLogic } from './use-logic';
import { useStyle } from './use-style';

import type * as Types from './type';

export const CsvExportModal: AdminWeb.Component<Types.Properties> = (properties) => {
   const { state, param, func } = useLogic(properties);
   const {
      root,
      content,
      section,
      section_header,
      section_title_group,
      section_title,
      count_badge,
      actions_group,
      small_btn,
      refresh_icon,
      hint,
      grid,
      column_card,
      checkbox,
      column_info,
      column_label,
      column_key,
      empty_box,
      custom_add_row,
      custom_input,
      footer,
   } = useStyle;

   return (
      <div className={root}>
         <div className={content}>
            <div className={section}>
               <div className={section_header}>
                  <div className={section_title_group}>
                     <span className={section_title}>{func.translate('standard.title')}</span>
                     <span className={count_badge}>
                        {state.selectedColumns.length} / {param.standardColumns.length}
                     </span>
                  </div>
                  <div className={actions_group}>
                     <button
                        type="button"
                        disabled={state.isExporting}
                        onClick={func.handleSelectBasicStandard}
                        className={small_btn({ variant: 'accent', disabled: state.isExporting })}
                     >
                        <span>{func.translate('actions.select_basic')}</span>
                     </button>
                     <button
                        type="button"
                        disabled={state.isExporting}
                        onClick={func.handleSelectAllStandard}
                        className={small_btn({ disabled: state.isExporting })}
                     >
                        <span>{func.translate('actions.select_all')}</span>
                     </button>
                     <button
                        type="button"
                        disabled={state.isExporting}
                        onClick={func.handleClearAllStandard}
                        className={small_btn({ disabled: state.isExporting })}
                     >
                        <span>{func.translate('actions.clear_all')}</span>
                     </button>
                  </div>
               </div>

               <div className={grid}>
                  {param.standardColumns.map((col) => {
                     const isChecked = param.selectedStandardSet.has(col.key);

                     return (
                        <label
                           key={col.key}
                           className={column_card({
                              checked: isChecked,
                              disabled: state.isExporting,
                           })}
                        >
                           <input
                              type="checkbox"
                              checked={isChecked}
                              disabled={state.isExporting}
                              onChange={() => func.handleToggleStandardColumn(col.key)}
                              className={checkbox}
                           />
                           <div className={column_info}>
                              <span className={column_label}>{col.header}</span>
                              <span className={column_key}>{col.key}</span>
                           </div>
                        </label>
                     );
                  })}
               </div>
            </div>

            <div className={section}>
               <div className={section_header}>
                  <div className={section_title_group}>
                     <span className={section_title}>{func.translate('metadata.title')}</span>
                     <span className={count_badge}>
                        {state.selectedMetadataKeys.length} / {state.availableMetadataKeys.length}
                     </span>
                  </div>
                  <div className={actions_group}>
                     <button
                        type="button"
                        disabled={state.isLoadingMetadata || state.isExporting}
                        onClick={func.handleRefreshMetadataKeys}
                        className={small_btn({
                           disabled: state.isLoadingMetadata || state.isExporting,
                        })}
                     >
                        <RefreshCw className={refresh_icon({ loading: state.isLoadingMetadata })} />
                        <span>{func.translate('actions.refresh_metadata')}</span>
                     </button>
                     {state.availableMetadataKeys.length > 0 && (
                        <>
                           <button
                              type="button"
                              disabled={state.isExporting}
                              onClick={func.handleSelectAllMetadata}
                              className={small_btn({ disabled: state.isExporting })}
                           >
                              <span>{func.translate('actions.select_all')}</span>
                           </button>
                           <button
                              type="button"
                              disabled={state.isExporting}
                              onClick={func.handleClearAllMetadata}
                              className={small_btn({ disabled: state.isExporting })}
                           >
                              <span>{func.translate('actions.clear_all')}</span>
                           </button>
                        </>
                     )}
                  </div>
               </div>

               <p className={hint}>
                  {state.rowsWithMetadataCount > 0
                     ? func.translate('metadata.detected_hint', {
                          keys: state.availableMetadataKeys.length,
                          rows: state.rowsWithMetadataCount,
                       })
                     : func.translate('metadata.hint')}
               </p>

               {state.isLoadingMetadata ? (
                  <div className={empty_box}>{func.translate('metadata.loading')}</div>
               ) : state.availableMetadataKeys.length === 0 ? (
                  <div className={empty_box}>{func.translate('metadata.empty')}</div>
               ) : (
                  <div className={grid}>
                     {state.availableMetadataKeys.map((metaKey) => {
                        const isChecked = param.selectedMetadataSet.has(metaKey);

                        return (
                           <label
                              key={metaKey}
                              className={column_card({
                                 checked: isChecked,
                                 disabled: state.isExporting,
                              })}
                           >
                              <input
                                 type="checkbox"
                                 checked={isChecked}
                                 disabled={state.isExporting}
                                 onChange={() => func.handleToggleMetadataKey(metaKey)}
                                 className={checkbox}
                              />
                              <div className={column_info}>
                                 <span className={column_label}>{metaKey}</span>
                                 <span className={column_key}>custom_metadata.{metaKey}</span>
                              </div>
                           </label>
                        );
                     })}
                  </div>
               )}

               <div className={custom_add_row}>
                  <input
                     type="text"
                     disabled={state.isExporting}
                     value={state.customMetadataKeyInput}
                     placeholder={func.translate('metadata.custom_key_placeholder')}
                     onChange={(e) => func.setState(e.target.value, 'customMetadataKeyInput')}
                     onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                           e.preventDefault();
                           func.handleAddCustomMetadataKey();
                        }
                     }}
                     className={custom_input}
                  />
                  <button
                     type="button"
                     disabled={state.isExporting || !state.customMetadataKeyInput.trim()}
                     onClick={func.handleAddCustomMetadataKey}
                     className={small_btn({
                        variant: 'accent',
                        disabled: state.isExporting || !state.customMetadataKeyInput.trim(),
                     })}
                  >
                     <Plus size={12} />
                     <span>{func.translate('actions.add_custom_key')}</span>
                  </button>
               </div>
            </div>
         </div>

         <div className={footer.wrapper}>
            <span className={footer.summary_text}>
               {param.totalSelectedColumnsCount > 0
                  ? func.translate('footer.selected_summary', { count: param.totalSelectedColumnsCount })
                  : func.translate('footer.none_selected')}
            </span>
            <div className={footer.buttons}>
               {func.onCancel && (
                  <button
                     type="button"
                     disabled={state.isExporting}
                     onClick={func.onCancel}
                     className={footer.cancel_button}
                  >
                     {func.translate('actions.close')}
                  </button>
               )}
               <button
                  type="button"
                  disabled={param.isExportDisabled}
                  onClick={() => void func.handleExportCsv()}
                  className={footer.submit_button({ disabled: param.isExportDisabled })}
               >
                  <Download size={14} />
                  <span>{func.translate(`actions.exporting_${state.isExporting}`)}</span>
               </button>
            </div>
         </div>
      </div>
   );
};
