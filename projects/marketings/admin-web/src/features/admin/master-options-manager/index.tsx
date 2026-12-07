'use client';

import { ArrowDown, ArrowUp, Code2, Globe, Hash, Info, Plus } from 'lucide-react';

import { ConfirmModal } from '@admin-web/components/confirm-modal';
import { FormField } from '@admin-web/components/form-field';
import { Modal } from '@admin-web/components/modal';
import { modalFormStyle } from '@admin-web/components/modal/form-style';
import { RowActions } from '@admin-web/components/row-actions';
import { StatusBadge } from '@admin-web/components/status-badge';
import { AdminSubNav } from '@admin-web/features/admin/sub-nav';

import { DELETE_OPTION_MODAL_ID, SAVE_OPTION_MODAL_ID } from './constants';
import { useLogic } from './use-logic';
import { useStyle } from './use-style';

import type * as Types from './type';

export const AdminMasterOptionsManager: AdminWeb.Component<Types.Properties> = (properties) => {
   const { state, param, func } = useLogic(properties);
   const { root, header, tabs, info_banner, table, modal } = useStyle;
   const { form, grid, footer } = modalFormStyle;

   const labelEnField = func.register('labelEn');
   const categoryName = func.translateRoot(`common.categories.${state.selectedCategory}`);

   return (
      <div className={root.wrapper}>
         <AdminSubNav />

         <div className={header.row}>
            <div className={header.text}>
               <h1 className={header.title}>{func.translate('title')}</h1>
               <p className={header.subtitle}>{func.translate('subtitle')}</p>
            </div>
            <button
               type="button"
               className={header.create_btn}
               onClick={func.openCreateModal}
            >
               <Plus size={16} />
               <span>{func.translate('create_button')}</span>
            </button>
         </div>

         <div className={info_banner.box}>
            <Info
               size={16}
               className={info_banner.icon}
            />
            <span>{func.translate('freetext_notice')}</span>
         </div>

         <div className={tabs.wrapper}>
            {param.categories.map((cat) => {
               const isActive = state.selectedCategory === cat;

               return (
                  <button
                     key={cat}
                     type="button"
                     className={tabs.tab({ active: isActive })}
                     onClick={() => func.setState(cat, 'selectedCategory')}
                  >
                     <span>{func.translateRoot(`common.categories.${cat}`)}</span>
                     <span className={tabs.count({ active: isActive })}>
                        {param.countByCategory[cat] ?? 0}
                     </span>
                  </button>
               );
            })}
         </div>

         <div className={table.card}>
            <div className={table.scroll}>
               <table className={table.el}>
                  <thead className={table.thead}>
                     <tr>
                        <th className={table.th}>{func.translate('columns.order')}</th>
                        <th className={table.th}>{func.translate('columns.code')}</th>
                        <th className={table.th}>{func.translate('columns.labels')}</th>
                        <th className={table.th}>{func.translate('columns.preview')}</th>
                        <th className={table.th}>{func.translate('columns.status')}</th>
                        <th className={table.th_right}>{func.translate('columns.actions')}</th>
                     </tr>
                  </thead>
                  <tbody className={table.tbody}>
                     {param.categoryOptions.length === 0 && (
                        <tr>
                           <td
                              colSpan={6}
                              className={table.empty}
                           >
                              {func.translate('empty_category')}
                           </td>
                        </tr>
                     )}

                     {param.categoryOptions.map((opt, index) => (
                        <tr
                           key={opt.id}
                           className={table.tr}
                        >
                           <td className={table.td}>
                              <div className={table.order_group}>
                                 <span className={table.order_num}>{index + 1}</span>
                                 <button
                                    type="button"
                                    aria-label={func.translateRoot('common.actions.move_up')}
                                    disabled={param.isPending || index === 0}
                                    className={table.reorder_btn({ disabled: param.isPending || index === 0 })}
                                    onClick={() => func.handleReorder(opt, 'up')}
                                 >
                                    <ArrowUp size={13} />
                                 </button>
                                 <button
                                    type="button"
                                    aria-label={func.translateRoot('common.actions.move_down')}
                                    disabled={param.isPending || index === param.categoryOptions.length - 1}
                                    className={table.reorder_btn({
                                       disabled: param.isPending || index === param.categoryOptions.length - 1,
                                    })}
                                    onClick={() => func.handleReorder(opt, 'down')}
                                 >
                                    <ArrowDown size={13} />
                                 </button>
                              </div>
                           </td>
                           <td className={table.td}>
                              <span className={table.code}>{opt.code}</span>
                           </td>
                           <td className={table.td}>
                              <div className={table.labels_stack}>
                                 <span className={table.label_primary}>VI: {opt.label_i18n.vi}</span>
                                 <span className={table.label_secondary}>EN: {opt.label_i18n.en}</span>
                              </div>
                           </td>
                           <td className={table.td}>
                              <span
                                 className={table.pill}
                                 style={{ backgroundColor: opt.color || '#64748b' }}
                              >
                                 <span className={table.pill_dot} />
                                 <span>{func.getLocalizedLabel(opt.label_i18n, param.locale, opt.code)}</span>
                              </span>
                           </td>
                           <td className={table.td}>
                              <button
                                 type="button"
                                 className={table.status_btn}
                                 title={func.translate('toggle_active')}
                                 onClick={() => func.handleToggleActive(opt)}
                              >
                                 <StatusBadge status={opt.is_active ? 'ACTIVE' : 'INACTIVE'}>
                                    {func.translateRoot(`common.status.${opt.is_active ? 'ACTIVE' : 'INACTIVE'}`)}
                                 </StatusBadge>
                              </button>
                           </td>
                           <td className={table.td_right}>
                              <RowActions
                                 editLabel={func.translateRoot('common.actions.edit')}
                                 deleteLabel={func.translateRoot('common.actions.delete')}
                                 onEdit={() => func.openEditModal(opt)}
                                 onDelete={() => func.openDeleteModal(opt)}
                              />
                           </td>
                        </tr>
                     ))}
                  </tbody>
               </table>
            </div>
         </div>

         <Modal
            id={SAVE_OPTION_MODAL_ID}
            disabled={param.isPending}
            title={func.translate(state.editingOption ? 'modals.edit_title' : 'modals.create_title', {
               category: categoryName,
            })}
            description={func.translate('modals.form_desc')}
            style={{ bodyClass: 'p-0', width: '40rem' }}
         >
            <form
               className={form}
               onSubmit={func.onSubmitOption}
            >
               <div className={grid}>
                  <FormField
                     id="opt-label-en"
                     Icon={Globe}
                     label={func.translate('fields.label_en_label')}
                     required
                     error={func.resolveFieldError(param.errors.labelEn?.message)}
                  >
                     <input
                        id="opt-label-en"
                        type="text"
                        placeholder={func.translate('fields.label_en_placeholder')}
                        {...labelEnField}
                        onChange={(event) => {
                           void labelEnField.onChange(event);
                           func.handleLabelEnChange(event);
                        }}
                     />
                  </FormField>

                  <FormField
                     id="opt-label-vi"
                     Icon={Globe}
                     label={func.translate('fields.label_vi_label')}
                     required
                     error={func.resolveFieldError(param.errors.labelVi?.message)}
                  >
                     <input
                        id="opt-label-vi"
                        type="text"
                        placeholder={func.translate('fields.label_vi_placeholder')}
                        {...func.register('labelVi')}
                     />
                  </FormField>

                  <FormField
                     id="opt-code"
                     Icon={Code2}
                     label={func.translate('fields.code_label')}
                     required
                     error={func.resolveFieldError(param.errors.code?.message)}
                  >
                     <input
                        id="opt-code"
                        type="text"
                        placeholder={func.translate('fields.code_placeholder')}
                        {...func.register('code')}
                     />
                  </FormField>

                  <FormField
                     id="opt-order"
                     Icon={Hash}
                     label={func.translate('fields.order_index_label')}
                  >
                     <input
                        id="opt-order"
                        type="number"
                        {...func.register('orderIndex', { valueAsNumber: true })}
                     />
                  </FormField>

                  <div className={modal.color_section}>
                     <span className={modal.color_label}>{func.translate('fields.color_label')}</span>
                     <div className={modal.color_row}>
                        {param.swatches.map((hex) => (
                           <button
                              key={hex}
                              type="button"
                              aria-label={hex}
                              className={modal.swatch_btn({ selected: param.watchedValues.color === hex })}
                              style={{ backgroundColor: hex }}
                              onClick={() => func.setColor(hex)}
                           />
                        ))}
                        <input
                           type="color"
                           value={param.watchedValues.color || '#0036e5'}
                           className={modal.color_picker}
                           onChange={(event) => func.setColor(event.target.value)}
                        />
                     </div>
                  </div>

                  <div className={modal.preview_box}>
                     <span className={modal.preview_label}>{func.translate('fields.live_preview')}</span>
                     <div className={modal.preview_pills}>
                        <span
                           className={table.pill}
                           style={{ backgroundColor: param.watchedValues.color || '#64748b' }}
                        >
                           <span className={table.pill_dot} />
                           <span>EN: {param.watchedValues.labelEn || 'Preview'}</span>
                        </span>
                        <span
                           className={table.pill}
                           style={{ backgroundColor: param.watchedValues.color || '#64748b' }}
                        >
                           <span className={table.pill_dot} />
                           <span>VI: {param.watchedValues.labelVi || 'Xem trước'}</span>
                        </span>
                     </div>
                  </div>

                  <label className={modal.toggle_box}>
                     <input
                        type="checkbox"
                        className={modal.checkbox}
                        {...func.register('isActive')}
                     />
                     <span className={modal.toggle_label}>{func.translate('fields.is_active_label')}</span>
                  </label>
               </div>

               <div className={footer.wrapper}>
                  <button
                     type="button"
                     disabled={param.isPending}
                     className={footer.cancel_button}
                     onClick={func.closeSaveModal}
                  >
                     {func.translateRoot('common.actions.cancel')}
                  </button>
                  <button
                     type="submit"
                     disabled={param.isPending}
                     className={footer.submit_button({ disabled: param.isPending })}
                  >
                     {func.translateRoot(`common.actions.saving_${param.isPending}`)}
                  </button>
               </div>
            </form>
         </Modal>

         <ConfirmModal
            id={DELETE_OPTION_MODAL_ID}
            isLoading={param.isPending}
            title={func.translate('modals.delete_title')}
            description={func.translate('modals.delete_desc')}
            message={func.translate('modals.delete_message', { code: state.deletingOption?.code ?? '' })}
            cancelLabel={func.translateRoot('common.actions.cancel')}
            confirmLabel={func.translateRoot('common.actions.delete')}
            loadingLabel={func.translateRoot('common.actions.deleting_true')}
            onConfirm={func.handleConfirmDelete}
         />
      </div>
   );
};
