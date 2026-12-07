'use client';

import {
   ArrowDown,
   ArrowRight,
   ArrowUp,
   Ban,
   CheckCircle2,
   Code2,
   Columns3,
   GitBranch,
   Globe,
   Hash,
   MessageSquare,
   Plus,
   Send,
   ShieldAlert,
   Zap,
} from 'lucide-react';

import { ConfirmModal } from '@admin-web/components/confirm-modal';
import { FormField } from '@admin-web/components/form-field';
import { Modal } from '@admin-web/components/modal';
import { modalFormStyle } from '@admin-web/components/modal/form-style';
import { RowActions } from '@admin-web/components/row-actions';
import { StatusBadge } from '@admin-web/components/status-badge';
import { AdminSubNav } from '@admin-web/features/admin/sub-nav';

import {
   DELETE_COLUMN_MODAL_ID,
   DELETE_TRANSITION_MODAL_ID,
   SAVE_COLUMN_MODAL_ID,
   SAVE_TRANSITION_MODAL_ID,
} from './constants';
import { useLogic } from './use-logic';
import { useStyle } from './use-style';

import type * as Types from './type';

export const AdminKanbanManager: AdminWeb.Component<Types.Properties> = (properties) => {
   const { state, param, func } = useLogic(properties);
   const { root, header, tabs, table, visual, transitions, modal } = useStyle;
   const { form, grid, footer } = modalFormStyle;

   const columnLabelEnField = func.registerColumn('labelEn');
   const watchedAllowedRoles = param.watchedTransition.allowedRoles ?? [];
   const watchedRequiredFields = param.watchedTransition.requiredFields ?? [];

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
               onClick={
                  state.activeTab === 'columns' ? func.openCreateColumnModal : func.openCreateTransitionModal
               }
            >
               <Plus size={16} />
               <span>
                  {func.translate(
                     state.activeTab === 'columns' ? 'columns_panel.add_button' : 'transitions_panel.add_button',
                  )}
               </span>
            </button>
         </div>

         <div className={tabs.wrapper}>
            <button
               type="button"
               className={tabs.tab({ active: state.activeTab === 'columns' })}
               onClick={() => func.setState('columns', 'activeTab')}
            >
               <Columns3 size={15} />
               <span>{func.translate('tabs.columns')}</span>
               <span className={tabs.count({ active: state.activeTab === 'columns' })}>
                  {param.sortedColumns.length}
               </span>
            </button>

            <button
               type="button"
               className={tabs.tab({ active: state.activeTab === 'transitions' })}
               onClick={() => func.setState('transitions', 'activeTab')}
            >
               <GitBranch size={15} />
               <span>{func.translate('tabs.transitions')}</span>
               <span className={tabs.count({ active: state.activeTab === 'transitions' })}>
                  {param.transitions.length}
               </span>
            </button>
         </div>

         {state.activeTab === 'columns' && (
            <div className={table.card}>
               <div className={table.scroll}>
                  <table className={table.el}>
                     <thead className={table.thead}>
                        <tr>
                           <th className={table.th}>{func.translate('columns_panel.table.order')}</th>
                           <th className={table.th}>{func.translate('columns_panel.table.slug')}</th>
                           <th className={table.th}>{func.translate('columns_panel.table.labels')}</th>
                           <th className={table.th}>{func.translate('columns_panel.table.flags')}</th>
                           <th className={table.th}>{func.translate('columns_panel.table.status')}</th>
                           <th className={table.th_right}>{func.translate('columns_panel.table.actions')}</th>
                        </tr>
                     </thead>
                     <tbody className={table.tbody}>
                        {param.sortedColumns.length === 0 && (
                           <tr>
                              <td
                                 colSpan={6}
                                 className={table.empty}
                              >
                                 {func.translateRoot('components.datatable.no_record')}
                              </td>
                           </tr>
                        )}

                        {param.sortedColumns.map((col, index) => (
                           <tr
                              key={col.id}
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
                                       onClick={() => func.handleReorderColumn(col, 'up')}
                                    >
                                       <ArrowUp size={13} />
                                    </button>
                                    <button
                                       type="button"
                                       aria-label={func.translateRoot('common.actions.move_down')}
                                       disabled={param.isPending || index === param.sortedColumns.length - 1}
                                       className={table.reorder_btn({
                                          disabled: param.isPending || index === param.sortedColumns.length - 1,
                                       })}
                                       onClick={() => func.handleReorderColumn(col, 'down')}
                                    >
                                       <ArrowDown size={13} />
                                    </button>
                                 </div>
                              </td>
                              <td className={table.td}>
                                 <span className={table.slug}>{col.slug}</span>
                              </td>
                              <td className={table.td}>
                                 <div className={table.labels_stack}>
                                    <div className={table.label_row}>
                                       <span
                                          className={table.pill}
                                          style={{ backgroundColor: col.color }}
                                       >
                                          <span className={table.pill_dot} />
                                          <span>{func.getLocalizedLabel(col.label_i18n, param.locale, col.slug)}</span>
                                       </span>
                                    </div>
                                    <span className={table.label_secondary}>
                                       EN: {col.label_i18n.en} · VI: {col.label_i18n.vi}
                                    </span>
                                 </div>
                              </td>
                              <td className={table.td}>
                                 <div className={table.flags_stack}>
                                    {col.is_submit_column && (
                                       <span className={table.flag_submit}>
                                          <Send size={11} />
                                          <span>{func.translate('columns_panel.badges.submit')}</span>
                                       </span>
                                    )}
                                    {col.is_terminal && (
                                       <span className={table.flag_terminal}>
                                          <CheckCircle2 size={11} />
                                          <span>{func.translate('columns_panel.badges.terminal')}</span>
                                       </span>
                                    )}
                                    {!col.is_submit_column && !col.is_terminal && (
                                       <span className={table.flag_none}>—</span>
                                    )}
                                 </div>
                              </td>
                              <td className={table.td}>
                                 <button
                                    type="button"
                                    className={table.status_btn}
                                    onClick={() => func.handleToggleColumnActive(col)}
                                 >
                                    <StatusBadge status={col.is_active ? 'ACTIVE' : 'INACTIVE'}>
                                       {func.translateRoot(`common.status.${col.is_active ? 'ACTIVE' : 'INACTIVE'}`)}
                                    </StatusBadge>
                                 </button>
                              </td>
                              <td className={table.td_right}>
                                 <RowActions
                                    editLabel={func.translateRoot('common.actions.edit')}
                                    deleteLabel={func.translateRoot('common.actions.delete')}
                                    onEdit={() => func.openEditColumnModal(col)}
                                    onDelete={() => func.openDeleteColumnModal(col)}
                                 />
                              </td>
                           </tr>
                        ))}
                     </tbody>
                  </table>
               </div>
            </div>
         )}

         {state.activeTab === 'transitions' && (
            <div className={transitions.wrapper}>
               <section className={visual.section}>
                  <div className={visual.header}>
                     <div className={visual.title_row}>
                        <GitBranch size={17} />
                        <h2>{func.translate('transitions_panel.visual_title')}</h2>
                     </div>
                     <p className={visual.desc}>{func.translate('transitions_panel.visual_desc')}</p>
                  </div>

                  <div className={visual.grid}>
                     {param.flowRows.map((row) => (
                        <div
                           key={row.column.id}
                           className={visual.card}
                        >
                           <div className={visual.card_top}>
                              <span
                                 className={table.pill}
                                 style={{ backgroundColor: row.column.color }}
                              >
                                 <span className={table.pill_dot} />
                                 <span>
                                    {func.getLocalizedLabel(row.column.label_i18n, param.locale, row.column.slug)}
                                 </span>
                              </span>
                              <span className={visual.card_slug}>{row.column.slug}</span>
                           </div>

                           <div className={visual.group}>
                              <span className={visual.group_label}>
                                 {func.translate('transitions_panel.outgoing_allowed')}
                              </span>

                              {row.outgoing.length === 0 ? (
                                 <span className={visual.no_outgoing}>
                                    {func.translate('transitions_panel.no_outgoing')}
                                 </span>
                              ) : (
                                 <div className={visual.allowed_list}>
                                    {row.outgoing.map(({ transition, target }) => (
                                       <div
                                          key={transition.id}
                                          className={visual.allowed_item}
                                       >
                                          <div className={visual.allowed_left}>
                                             <ArrowRight
                                                size={14}
                                                className={visual.allowed_arrow}
                                             />
                                             <span>
                                                {func.getLocalizedLabel(target.label_i18n, param.locale, target.slug)}
                                             </span>
                                          </div>
                                          <div className={visual.allowed_meta}>
                                             {transition.allowed_roles.map((role) => (
                                                <span
                                                   key={role}
                                                   className={table.role_chip}
                                                >
                                                   <span
                                                      className={table.role_dot}
                                                      style={{ backgroundColor: func.getRoleColor(role) }}
                                                   />
                                                   <span>{func.getRoleLabel(role)}</span>
                                                </span>
                                             ))}
                                             {transition.required_fields.length === 0 ? (
                                                <span className={table.direct_chip}>
                                                   <Zap size={10} />
                                                   <span>{func.translate('transitions_panel.direct_move')}</span>
                                                </span>
                                             ) : (
                                                <span className={table.field_chip}>
                                                   <ShieldAlert size={10} />
                                                   <span>
                                                      {func.translate('transitions_panel.requires_gate')}{' '}
                                                      {transition.required_fields
                                                         .map((field) =>
                                                            func.translateRoot(`common.required_fields.${field}`),
                                                         )
                                                         .join(', ')}
                                                   </span>
                                                </span>
                                             )}
                                          </div>
                                       </div>
                                    ))}
                                 </div>
                              )}
                           </div>

                           {row.blockedTargets.length > 0 && (
                              <div className={visual.group}>
                                 <span className={visual.group_label}>
                                    {func.translate('transitions_panel.blocked_reverse')}
                                 </span>
                                 <div className={visual.blocked_list}>
                                    {row.blockedTargets.map((blocked) => (
                                       <span
                                          key={blocked.id}
                                          className={visual.blocked_chip}
                                       >
                                          <Ban size={10} />
                                          <span>
                                             {func.getLocalizedLabel(blocked.label_i18n, param.locale, blocked.slug)}
                                          </span>
                                       </span>
                                    ))}
                                 </div>
                              </div>
                           )}
                        </div>
                     ))}
                  </div>
               </section>

               <div className={table.card}>
                  <div className={table.scroll}>
                     <table className={table.el}>
                        <thead className={table.thead}>
                           <tr>
                              <th className={table.th}>{func.translate('transitions_panel.table.direction')}</th>
                              <th className={table.th}>{func.translate('transitions_panel.table.allowed_roles')}</th>
                              <th className={table.th}>{func.translate('transitions_panel.table.required_fields')}</th>
                              <th className={table.th}>{func.translate('transitions_panel.table.prompt')}</th>
                              <th className={table.th}>{func.translate('transitions_panel.table.status')}</th>
                              <th className={table.th_right}>{func.translate('transitions_panel.table.actions')}</th>
                           </tr>
                        </thead>
                        <tbody className={table.tbody}>
                           {param.transitions.length === 0 && (
                              <tr>
                                 <td
                                    colSpan={6}
                                    className={table.empty}
                                 >
                                    {func.translateRoot('components.datatable.no_record')}
                                 </td>
                              </tr>
                           )}

                           {param.transitions.map((rule) => {
                              const fromCol = param.columnById[rule.from_column_id];
                              const toCol = param.columnById[rule.to_column_id];
                              const promptLabel = rule.popup_prompt_i18n
                                 ? func.getLocalizedLabel(rule.popup_prompt_i18n, param.locale, '')
                                 : '';

                              return (
                                 <tr
                                    key={rule.id}
                                    className={table.tr}
                                 >
                                    <td className={table.td}>
                                       <div className={table.direction_row}>
                                          <span
                                             className={table.pill}
                                             style={{ backgroundColor: fromCol?.color || '#64748b' }}
                                          >
                                             <span className={table.pill_dot} />
                                             <span>
                                                {fromCol
                                                   ? func.getLocalizedLabel(
                                                        fromCol.label_i18n,
                                                        param.locale,
                                                        fromCol.slug,
                                                     )
                                                   : rule.from_column_id}
                                             </span>
                                          </span>
                                          <ArrowRight
                                             size={14}
                                             className={table.direction_arrow}
                                          />
                                          <span
                                             className={table.pill}
                                             style={{ backgroundColor: toCol?.color || '#64748b' }}
                                          >
                                             <span className={table.pill_dot} />
                                             <span>
                                                {toCol
                                                   ? func.getLocalizedLabel(toCol.label_i18n, param.locale, toCol.slug)
                                                   : rule.to_column_id}
                                             </span>
                                          </span>
                                       </div>
                                    </td>
                                    <td className={table.td}>
                                       <div className={table.chip_group}>
                                          {rule.allowed_roles.map((role) => (
                                             <span
                                                key={role}
                                                className={table.role_chip}
                                             >
                                                <span
                                                   className={table.role_dot}
                                                   style={{ backgroundColor: func.getRoleColor(role) }}
                                                />
                                                <span>{func.getRoleLabel(role)}</span>
                                             </span>
                                          ))}
                                       </div>
                                    </td>
                                    <td className={table.td}>
                                       <div className={table.chip_group}>
                                          {rule.required_fields.length === 0 ? (
                                             <span className={table.direct_chip}>
                                                <Zap size={11} />
                                                <span>{func.translate('transitions_panel.direct_move')}</span>
                                             </span>
                                          ) : (
                                             rule.required_fields.map((field) => (
                                                <span
                                                   key={field}
                                                   className={table.field_chip}
                                                >
                                                   <ShieldAlert size={11} />
                                                   <span>
                                                      {func.translateRoot(`common.required_fields.${field}`)}
                                                   </span>
                                                </span>
                                             ))
                                          )}
                                       </div>
                                    </td>
                                    <td className={table.td}>
                                       {promptLabel ? (
                                          <span
                                             className={table.prompt_text}
                                             title={promptLabel}
                                          >
                                             {promptLabel}
                                          </span>
                                       ) : (
                                          <span className={table.flag_none}>—</span>
                                       )}
                                    </td>
                                    <td className={table.td}>
                                       <button
                                          type="button"
                                          className={table.status_btn}
                                          onClick={() => func.handleToggleTransitionActive(rule)}
                                       >
                                          <StatusBadge status={rule.is_active ? 'ACTIVE' : 'INACTIVE'}>
                                             {func.translateRoot(
                                                `common.status.${rule.is_active ? 'ACTIVE' : 'INACTIVE'}`,
                                             )}
                                          </StatusBadge>
                                       </button>
                                    </td>
                                    <td className={table.td_right}>
                                       <RowActions
                                          editLabel={func.translateRoot('common.actions.edit')}
                                          deleteLabel={func.translateRoot('common.actions.delete')}
                                          onEdit={() => func.openEditTransitionModal(rule)}
                                          onDelete={() => func.openDeleteTransitionModal(rule)}
                                       />
                                    </td>
                                 </tr>
                              );
                           })}
                        </tbody>
                     </table>
                  </div>
               </div>
            </div>
         )}

         <Modal
            id={SAVE_COLUMN_MODAL_ID}
            disabled={param.isPending}
            title={func.translate(
               state.editingColumn ? 'columns_panel.modals.edit_title' : 'columns_panel.modals.create_title',
            )}
            description={func.translate('columns_panel.modals.form_desc')}
            style={{ bodyClass: 'p-0', width: '40rem' }}
         >
            <form
               className={form}
               onSubmit={func.onSubmitColumn}
            >
               <div className={grid}>
                  <FormField
                     id="col-label-en"
                     Icon={Globe}
                     label={func.translate('columns_panel.fields.label_en_label')}
                     required
                     error={func.resolveFieldError(param.columnErrors.labelEn?.message)}
                  >
                     <input
                        id="col-label-en"
                        type="text"
                        placeholder={func.translate('columns_panel.fields.label_en_placeholder')}
                        {...columnLabelEnField}
                        onChange={(event) => {
                           void columnLabelEnField.onChange(event);
                           func.handleColumnLabelEnChange(event);
                        }}
                     />
                  </FormField>

                  <FormField
                     id="col-label-vi"
                     Icon={Globe}
                     label={func.translate('columns_panel.fields.label_vi_label')}
                     required
                     error={func.resolveFieldError(param.columnErrors.labelVi?.message)}
                  >
                     <input
                        id="col-label-vi"
                        type="text"
                        placeholder={func.translate('columns_panel.fields.label_vi_placeholder')}
                        {...func.registerColumn('labelVi')}
                     />
                  </FormField>

                  <FormField
                     id="col-slug"
                     Icon={Code2}
                     label={func.translate('columns_panel.fields.slug_label')}
                     required
                     error={func.resolveFieldError(param.columnErrors.slug?.message)}
                  >
                     <input
                        id="col-slug"
                        type="text"
                        placeholder={func.translate('columns_panel.fields.slug_placeholder')}
                        {...func.registerColumn('slug')}
                     />
                  </FormField>

                  <FormField
                     id="col-order"
                     Icon={Hash}
                     label={func.translate('columns_panel.fields.order_label')}
                  >
                     <input
                        id="col-order"
                        type="number"
                        {...func.registerColumn('defaultOrderIndex', { valueAsNumber: true })}
                     />
                  </FormField>

                  <div className={modal.color_section}>
                     <span className={modal.color_label}>{func.translate('columns_panel.fields.color_label')}</span>
                     <div className={modal.color_row}>
                        {param.swatches.map((hex) => (
                           <button
                              key={hex}
                              type="button"
                              aria-label={hex}
                              className={modal.swatch_btn({ selected: param.watchedColumn.color === hex })}
                              style={{ backgroundColor: hex }}
                              onClick={() => func.setColumnColor(hex)}
                           />
                        ))}
                        <input
                           type="color"
                           value={param.watchedColumn.color || '#0036e5'}
                           className={modal.color_picker}
                           onChange={(event) => func.setColumnColor(event.target.value)}
                        />
                     </div>
                  </div>

                  <div className={modal.toggle_stack}>
                     <label className={modal.toggle_box}>
                        <input
                           type="checkbox"
                           className={modal.checkbox}
                           {...func.registerColumn('isSubmitColumn')}
                        />
                        <span className={modal.toggle_label}>
                           {func.translate('columns_panel.fields.is_submit_label')}
                        </span>
                     </label>

                     <label className={modal.toggle_box}>
                        <input
                           type="checkbox"
                           className={modal.checkbox}
                           {...func.registerColumn('isTerminal')}
                        />
                        <span className={modal.toggle_label}>
                           {func.translate('columns_panel.fields.is_terminal_label')}
                        </span>
                     </label>

                     <label className={modal.toggle_box}>
                        <input
                           type="checkbox"
                           className={modal.checkbox}
                           {...func.registerColumn('isActive')}
                        />
                        <span className={modal.toggle_label}>
                           {func.translate('columns_panel.fields.is_active_label')}
                        </span>
                     </label>
                  </div>
               </div>

               <div className={footer.wrapper}>
                  <button
                     type="button"
                     disabled={param.isPending}
                     className={footer.cancel_button}
                     onClick={func.closeColumnModal}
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
            id={DELETE_COLUMN_MODAL_ID}
            isLoading={param.isPending}
            title={func.translate('columns_panel.modals.delete_title')}
            description={func.translate('columns_panel.modals.delete_desc')}
            message={func.translate('columns_panel.modals.delete_message', {
               slug: state.deletingColumn?.slug ?? '',
            })}
            cancelLabel={func.translateRoot('common.actions.cancel')}
            confirmLabel={func.translateRoot('common.actions.delete')}
            loadingLabel={func.translateRoot('common.actions.deleting_true')}
            onConfirm={func.handleConfirmDeleteColumn}
         />

         <Modal
            id={SAVE_TRANSITION_MODAL_ID}
            disabled={param.isPending}
            title={func.translate(
               state.editingTransition
                  ? 'transitions_panel.modals.edit_title'
                  : 'transitions_panel.modals.create_title',
            )}
            description={func.translate('transitions_panel.modals.form_desc')}
            style={{ bodyClass: 'p-0', width: '42rem' }}
         >
            <form
               className={form}
               onSubmit={func.onSubmitTransition}
            >
               <div className={grid}>
                  <FormField
                     id="trans-from-col"
                     Icon={Columns3}
                     label={func.translate('transitions_panel.fields.from_column_label')}
                     required
                     error={func.resolveFieldError(param.transitionErrors.fromColumnId?.message)}
                  >
                     <select
                        id="trans-from-col"
                        {...func.registerTransition('fromColumnId')}
                     >
                        <option value="">{func.translate('transitions_panel.fields.select_column')}</option>
                        {param.sortedColumns.map((col) => (
                           <option
                              key={col.id}
                              value={col.id}
                           >
                              {func.getLocalizedLabel(col.label_i18n, param.locale, col.slug)} ({col.slug})
                           </option>
                        ))}
                     </select>
                  </FormField>

                  <FormField
                     id="trans-to-col"
                     Icon={Columns3}
                     label={func.translate('transitions_panel.fields.to_column_label')}
                     required
                     error={func.resolveFieldError(param.transitionErrors.toColumnId?.message)}
                  >
                     <select
                        id="trans-to-col"
                        {...func.registerTransition('toColumnId')}
                     >
                        <option value="">{func.translate('transitions_panel.fields.select_column')}</option>
                        {param.sortedColumns.map((col) => (
                           <option
                              key={col.id}
                              value={col.id}
                           >
                              {func.getLocalizedLabel(col.label_i18n, param.locale, col.slug)} ({col.slug})
                           </option>
                        ))}
                     </select>
                  </FormField>

                  <div className={modal.choice_section}>
                     <div className={modal.choice_header}>
                        <span className={modal.choice_label}>
                           {func.translate('transitions_panel.fields.allowed_roles_label')}
                        </span>
                        {param.transitionErrors.allowedRoles?.message && (
                           <span className={modal.choice_error}>
                              {func.resolveFieldError(param.transitionErrors.allowedRoles.message)}
                           </span>
                        )}
                     </div>
                     <div className={modal.choice_row}>
                        {param.roles.map((role) => {
                           const checked = watchedAllowedRoles.includes(role.code);

                           return (
                              <label
                                 key={role.code}
                                 className={modal.check_chip({ checked })}
                              >
                                 <input
                                    type="checkbox"
                                    className={modal.checkbox}
                                    checked={checked}
                                    onChange={() => func.toggleAllowedRole(role.code)}
                                 />
                                 <span
                                    className={table.role_dot}
                                    style={{ backgroundColor: role.color }}
                                 />
                                 <span>{func.getRoleLabel(role.code)}</span>
                              </label>
                           );
                        })}
                     </div>
                  </div>

                  <div className={modal.choice_section}>
                     <span className={modal.choice_label}>
                        {func.translate('transitions_panel.fields.required_fields_label')}
                     </span>
                     <span className={modal.choice_hint}>
                        {func.translate('transitions_panel.fields.required_fields_hint')}
                     </span>
                     <div className={modal.choice_row}>
                        {param.requiredFields.map((field) => {
                           const checked = watchedRequiredFields.includes(field);

                           return (
                              <label
                                 key={field}
                                 className={modal.check_chip({ checked })}
                              >
                                 <input
                                    type="checkbox"
                                    className={modal.checkbox}
                                    checked={checked}
                                    onChange={() => func.toggleRequiredField(field)}
                                 />
                                 <span>{func.translateRoot(`common.required_fields.${field}`)}</span>
                              </label>
                           );
                        })}
                     </div>
                  </div>

                  {watchedRequiredFields.length > 0 && (
                     <div className={modal.prompt_section}>
                        <FormField
                           id="trans-prompt-en"
                           Icon={MessageSquare}
                           label={func.translate('transitions_panel.fields.prompt_en_label')}
                        >
                           <input
                              id="trans-prompt-en"
                              type="text"
                              placeholder={func.translate('transitions_panel.fields.prompt_en_placeholder')}
                              {...func.registerTransition('promptEn')}
                           />
                        </FormField>

                        <FormField
                           id="trans-prompt-vi"
                           Icon={MessageSquare}
                           label={func.translate('transitions_panel.fields.prompt_vi_label')}
                        >
                           <input
                              id="trans-prompt-vi"
                              type="text"
                              placeholder={func.translate('transitions_panel.fields.prompt_vi_placeholder')}
                              {...func.registerTransition('promptVi')}
                           />
                        </FormField>
                     </div>
                  )}

                  <div className={modal.toggle_stack}>
                     <label className={modal.toggle_box}>
                        <input
                           type="checkbox"
                           className={modal.checkbox}
                           {...func.registerTransition('isActive')}
                        />
                        <span className={modal.toggle_label}>
                           {func.translate('transitions_panel.fields.is_active_label')}
                        </span>
                     </label>
                  </div>
               </div>

               <div className={footer.wrapper}>
                  <button
                     type="button"
                     disabled={param.isPending}
                     className={footer.cancel_button}
                     onClick={func.closeTransitionModal}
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
            id={DELETE_TRANSITION_MODAL_ID}
            isLoading={param.isPending}
            title={func.translate('transitions_panel.modals.delete_title')}
            message={func.translate('transitions_panel.modals.delete_message')}
            cancelLabel={func.translateRoot('common.actions.cancel')}
            confirmLabel={func.translateRoot('common.actions.delete')}
            loadingLabel={func.translateRoot('common.actions.deleting_true')}
            onConfirm={func.handleConfirmDeleteTransition}
         />
      </div>
   );
};
