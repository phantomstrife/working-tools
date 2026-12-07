'use client';

import Link from 'next/link';
import {
   ArrowDown,
   ArrowLeft,
   ArrowRight,
   ArrowUp,
   CheckCircle2,
   Columns3,
   MessageSquare,
   Pencil,
   Plus,
   RotateCcw,
   Save,
   ShieldAlert,
   Sparkles,
   Star,
   Trash2,
   UsersRound,
   Zap,
} from 'lucide-react';

import { ConfirmModal } from '@admin-web/components/confirm-modal';
import { FormField } from '@admin-web/components/form-field';
import { Modal } from '@admin-web/components/modal';
import { modalFormStyle } from '@admin-web/components/modal/form-style';
import { ROUTE } from '@admin-web/routes/constants';

import { DELETE_TEAM_OVERRIDE_MODAL_ID, SAVE_TEAM_OVERRIDE_MODAL_ID } from './constants';
import { useLogic } from './use-logic';
import { useStyle } from './use-style';

import type * as Types from './type';

export const TeamWorkflowConfigurator: AdminWeb.Component<Types.Properties> = (properties) => {
   const { state, param, func } = useLogic(properties);
   const { root, header, empty_card, banner, section, columns, transitions, modal } = useStyle;
   const { form, grid, footer } = modalFormStyle;

   const watchedAllowedRoles = param.watchedValues.allowedRoles ?? [];
   const watchedRequiredFields = param.watchedValues.requiredFields ?? [];

   if (param.teams.length === 0 || !param.selectedTeam) {
      return (
         <div className={root.wrapper}>
            {param.mode === 'admin' && (
               <Link
                  href={ROUTE.ADMIN.TEAMS}
                  className={header.back_link}
               >
                  <ArrowLeft size={15} />
                  <span>{func.translate('back_to_teams')}</span>
               </Link>
            )}

            <div className={empty_card.wrapper}>
               <div className={empty_card.icon_box}>
                  <UsersRound size={24} />
               </div>
               <h1 className={empty_card.title}>{func.translate('no_assigned_teams_title')}</h1>
               <p className={empty_card.desc}>{func.translate('no_assigned_teams_desc')}</p>
            </div>
         </div>
      );
   }

   return (
      <div className={root.wrapper}>
         <div className={header.row}>
            <div className={header.left}>
               {param.mode === 'admin' && (
                  <Link
                     href={ROUTE.ADMIN.TEAMS}
                     className={header.back_link}
                  >
                     <ArrowLeft size={15} />
                     <span>{func.translate('back_to_teams')}</span>
                  </Link>
               )}
               <h1 className={header.title}>{func.translate('title')}</h1>
               <p className={header.subtitle}>{func.translate('subtitle')}</p>
            </div>

            <div className={header.selector_box}>
               <label
                  htmlFor="workflow-team-select"
                  className={header.selector_label}
               >
                  {func.translate('team_selector_label')}
               </label>
               <select
                  id="workflow-team-select"
                  className={header.selector}
                  value={param.selectedTeam.id}
                  onChange={(event) => func.handleSelectTeam(event.target.value)}
               >
                  {param.teams.map((team) => (
                     <option
                        key={team.id}
                        value={team.id}
                     >
                        {team.name}
                     </option>
                  ))}
               </select>
            </div>
         </div>

         {param.showEmptyWorkflowBanner && (
            <div className={banner.wrapper}>
               <div className={banner.left}>
                  <Sparkles
                     size={20}
                     className={banner.icon}
                  />
                  <div className={banner.text}>
                     <h2 className={banner.title}>{func.translate('empty_workflow_banner_title')}</h2>
                     <p className={banner.desc}>{func.translate('empty_workflow_banner_desc')}</p>
                  </div>
               </div>
               <button
                  type="button"
                  disabled={param.isPending}
                  className={section.action_btn({ tone: 'accent', disabled: param.isPending })}
                  onClick={func.handleApplyDefaults}
               >
                  <Sparkles size={15} />
                  <span>
                     {func.translate(param.isPending ? 'applying_defaults' : 'apply_defaults_button')}
                  </span>
               </button>
            </div>
         )}

         <section className={section.card}>
            <div className={section.header}>
               <div className={section.header_text}>
                  <h2 className={section.title}>{func.translate('columns_section.title')}</h2>
                  <p className={section.desc}>{func.translate('columns_section.desc')}</p>
               </div>
               <button
                  type="button"
                  disabled={param.isPending}
                  className={section.action_btn({ tone: 'primary', disabled: param.isPending })}
                  onClick={func.handleSaveColumns}
               >
                  <Save size={15} />
                  <span>
                     {func.translate(
                        param.isPending ? 'columns_section.saving_columns' : 'columns_section.save_columns',
                     )}
                  </span>
               </button>
            </div>

            <div className={columns.grid}>
               <div className={columns.pane}>
                  <h3 className={columns.pane_heading}>
                     {func.translate('columns_section.assigned_heading', { count: param.draftColumns.length })}
                  </h3>

                  {param.draftColumns.length === 0 ? (
                     <p className={columns.empty_note}>{func.translate('columns_section.no_active_columns')}</p>
                  ) : (
                     <div className={columns.list}>
                        {param.draftColumns.map((entry, index) => {
                           const col = param.globalColumnById[entry.columnId];
                           if (!col) {
                              return null;
                           }

                           return (
                              <div
                                 key={entry.columnId}
                                 className={columns.assigned_row}
                              >
                                 <div className={columns.assigned_left}>
                                    <div className={columns.order_group}>
                                       <span className={columns.order_num}>{index + 1}</span>
                                       <button
                                          type="button"
                                          aria-label={func.translateRoot('common.actions.move_up')}
                                          disabled={param.isPending || index === 0}
                                          className={columns.reorder_btn({ disabled: param.isPending || index === 0 })}
                                          onClick={() => func.handleMoveColumn(index, 'up')}
                                       >
                                          <ArrowUp size={13} />
                                       </button>
                                       <button
                                          type="button"
                                          aria-label={func.translateRoot('common.actions.move_down')}
                                          disabled={param.isPending || index === param.draftColumns.length - 1}
                                          className={columns.reorder_btn({
                                             disabled: param.isPending || index === param.draftColumns.length - 1,
                                          })}
                                          onClick={() => func.handleMoveColumn(index, 'down')}
                                       >
                                          <ArrowDown size={13} />
                                       </button>
                                    </div>

                                    <div className={columns.col_info}>
                                       <span
                                          className={columns.pill}
                                          style={{ backgroundColor: col.color }}
                                       >
                                          <span className={columns.pill_dot} />
                                          <span>{func.getLocalizedLabel(col.label_i18n, param.locale, col.slug)}</span>
                                       </span>
                                       <span className={columns.col_meta}>{col.slug}</span>
                                    </div>
                                 </div>

                                 <div className={columns.assigned_right}>
                                    <button
                                       type="button"
                                       className={columns.initial_btn({ selected: entry.isInitial })}
                                       onClick={() => func.handleSetInitial(entry.columnId)}
                                    >
                                       {entry.isInitial ? <Star size={12} /> : <CheckCircle2 size={12} />}
                                       <span>
                                          {func.translate(
                                             entry.isInitial
                                                ? 'columns_section.initial_badge'
                                                : 'columns_section.set_initial',
                                          )}
                                       </span>
                                    </button>
                                    <button
                                       type="button"
                                       className={columns.remove_btn}
                                       onClick={() => func.handleRemoveColumn(entry.columnId)}
                                    >
                                       <Trash2 size={12} />
                                       <span>{func.translate('columns_section.remove_from_team')}</span>
                                    </button>
                                 </div>
                              </div>
                           );
                        })}
                     </div>
                  )}
               </div>

               <div className={columns.pane}>
                  <h3 className={columns.pane_heading}>{func.translate('columns_section.pool_heading')}</h3>

                  <div className={columns.list}>
                     {param.globalColumns.map((col) => {
                        const isAssigned = param.activeColumnIdSet.has(col.id);

                        return (
                           <div
                              key={col.id}
                              className={columns.pool_row({ assigned: isAssigned })}
                           >
                              <div className={columns.col_info}>
                                 <span
                                    className={columns.pill}
                                    style={{ backgroundColor: col.color }}
                                 >
                                    <span className={columns.pill_dot} />
                                    <span>{func.getLocalizedLabel(col.label_i18n, param.locale, col.slug)}</span>
                                 </span>
                                 <span className={columns.col_meta}>
                                    {col.slug} · EN: {col.label_i18n.en} / VI: {col.label_i18n.vi}
                                 </span>
                              </div>

                              {isAssigned ? (
                                 <button
                                    type="button"
                                    className={columns.remove_btn}
                                    onClick={() => func.handleRemoveColumn(col.id)}
                                 >
                                    <Trash2 size={12} />
                                    <span>{func.translate('columns_section.remove_from_team')}</span>
                                 </button>
                              ) : (
                                 <button
                                    type="button"
                                    className={columns.add_btn}
                                    onClick={() => func.handleAddColumn(col.id)}
                                 >
                                    <Plus size={13} />
                                    <span>{func.translate('columns_section.add_to_team')}</span>
                                 </button>
                              )}
                           </div>
                        );
                     })}
                  </div>
               </div>
            </div>
         </section>

         <section className={section.card}>
            <div className={section.header}>
               <div className={section.header_text}>
                  <h2 className={section.title}>{func.translate('transitions_section.title')}</h2>
                  <p className={section.desc}>{func.translate('transitions_section.desc')}</p>
               </div>
               <button
                  type="button"
                  disabled={param.isPending}
                  className={section.action_btn({ tone: 'primary', disabled: param.isPending })}
                  onClick={func.openCreateOverrideModal}
               >
                  <Plus size={15} />
                  <span>{func.translate('transitions_section.add_override_button')}</span>
               </button>
            </div>

            <div className={transitions.scroll}>
               <table className={transitions.table}>
                  <thead className={transitions.thead}>
                     <tr>
                        <th className={transitions.th}>
                           {func.translateRoot('features.admin.kanban.transitions_panel.table.direction')}
                        </th>
                        <th className={transitions.th}>
                           {func.translateRoot('features.admin.kanban.transitions_panel.table.status')}
                        </th>
                        <th className={transitions.th}>
                           {func.translateRoot('features.admin.kanban.transitions_panel.table.allowed_roles')}
                        </th>
                        <th className={transitions.th}>
                           {func.translateRoot('features.admin.kanban.transitions_panel.table.required_fields')}
                        </th>
                        <th className={transitions.th_right}>
                           {func.translateRoot('features.admin.kanban.transitions_panel.table.actions')}
                        </th>
                     </tr>
                  </thead>
                  <tbody className={transitions.tbody}>
                     {param.effectiveTransitions.length === 0 && (
                        <tr>
                           <td
                              colSpan={5}
                              className={transitions.empty}
                           >
                              {func.translate('transitions_section.no_transitions')}
                           </td>
                        </tr>
                     )}

                     {param.effectiveTransitions.map((row) => {
                        const fromCol = param.globalColumnById[row.rule.from_column_id];
                        const toCol = param.globalColumnById[row.rule.to_column_id];
                        const teamOverride = row.teamOverride;
                        const sourceBadgeKey =
                           row.source === 'inherited'
                              ? 'transitions_section.badge_inherited'
                              : row.source === 'override'
                                ? 'transitions_section.badge_override'
                                : 'transitions_section.badge_disabled_override';

                        return (
                           <tr
                              key={row.pairKey}
                              className={transitions.tr}
                           >
                              <td className={transitions.td}>
                                 <div className={transitions.direction_row}>
                                    <span
                                       className={columns.pill}
                                       style={{ backgroundColor: fromCol?.color || '#64748b' }}
                                    >
                                       <span className={columns.pill_dot} />
                                       <span>
                                          {fromCol
                                             ? func.getLocalizedLabel(fromCol.label_i18n, param.locale, fromCol.slug)
                                             : row.rule.from_column_id}
                                       </span>
                                    </span>
                                    <ArrowRight
                                       size={14}
                                       className={transitions.direction_arrow}
                                    />
                                    <span
                                       className={columns.pill}
                                       style={{ backgroundColor: toCol?.color || '#64748b' }}
                                    >
                                       <span className={columns.pill_dot} />
                                       <span>
                                          {toCol
                                             ? func.getLocalizedLabel(toCol.label_i18n, param.locale, toCol.slug)
                                             : row.rule.to_column_id}
                                       </span>
                                    </span>
                                 </div>
                              </td>
                              <td className={transitions.td}>
                                 <span className={transitions.source_badge({ source: row.source })}>
                                    {func.translate(sourceBadgeKey)}
                                 </span>
                              </td>
                              <td className={transitions.td}>
                                 <div className={transitions.chip_group}>
                                    {row.rule.allowed_roles.map((role) => (
                                       <span
                                          key={role}
                                          className={transitions.role_chip}
                                       >
                                          <span
                                             className={transitions.role_dot}
                                             style={{ backgroundColor: func.getRoleColor(role) }}
                                          />
                                          <span>{func.getRoleLabel(role)}</span>
                                       </span>
                                    ))}
                                 </div>
                              </td>
                              <td className={transitions.td}>
                                 <div className={transitions.chip_group}>
                                    {row.rule.required_fields.length === 0 ? (
                                       <span className={transitions.direct_chip}>
                                          <Zap size={11} />
                                          <span>
                                             {func.translateRoot('features.admin.kanban.transitions_panel.direct_move')}
                                          </span>
                                       </span>
                                    ) : (
                                       row.rule.required_fields.map((field) => (
                                          <span
                                             key={field}
                                             className={transitions.field_chip}
                                          >
                                             <ShieldAlert size={11} />
                                             <span>{func.translateRoot(`common.required_fields.${field}`)}</span>
                                          </span>
                                       ))
                                    )}
                                 </div>
                              </td>
                              <td className={transitions.td_right}>
                                 <div className={transitions.actions_row}>
                                    {teamOverride ? (
                                       <>
                                          <button
                                             type="button"
                                             className={transitions.small_btn}
                                             onClick={() => func.openEditOverrideModal(teamOverride)}
                                          >
                                             <Pencil size={12} />
                                             <span>{func.translateRoot('common.actions.edit')}</span>
                                          </button>
                                          <button
                                             type="button"
                                             className={transitions.revert_btn}
                                             onClick={() => func.openDeleteOverrideModal(teamOverride)}
                                          >
                                             <RotateCcw size={12} />
                                             <span>{func.translate('transitions_section.revert_button')}</span>
                                          </button>
                                       </>
                                    ) : (
                                       <button
                                          type="button"
                                          className={transitions.small_btn}
                                          onClick={() => func.openCustomizeGlobalModal(row.rule)}
                                       >
                                          <Pencil size={12} />
                                          <span>{func.translate('transitions_section.customize_button')}</span>
                                       </button>
                                    )}
                                 </div>
                              </td>
                           </tr>
                        );
                     })}
                  </tbody>
               </table>
            </div>
         </section>

         <Modal
            id={SAVE_TEAM_OVERRIDE_MODAL_ID}
            disabled={param.isPending}
            title={func.translate(
               state.editingOverride
                  ? 'transitions_section.modals.edit_title'
                  : 'transitions_section.modals.create_title',
            )}
            description={func.translate('transitions_section.modals.form_desc', {
               team: param.selectedTeam.name,
            })}
            style={{ bodyClass: 'p-0', width: '42rem' }}
         >
            <form
               className={form}
               onSubmit={func.onSubmitOverride}
            >
               <div className={grid}>
                  {state.lockPairInModal ? (
                     <div className={modal.locked_pair}>
                        <input
                           type="hidden"
                           {...func.register('fromColumnId')}
                        />
                        <input
                           type="hidden"
                           {...func.register('toColumnId')}
                        />
                        {(() => {
                           const fromCol = param.watchedValues.fromColumnId
                              ? param.globalColumnById[param.watchedValues.fromColumnId]
                              : undefined;
                           const toCol = param.watchedValues.toColumnId
                              ? param.globalColumnById[param.watchedValues.toColumnId]
                              : undefined;

                           return (
                              <div className={transitions.direction_row}>
                                 <span
                                    className={columns.pill}
                                    style={{ backgroundColor: fromCol?.color || '#64748b' }}
                                 >
                                    <span className={columns.pill_dot} />
                                    <span>
                                       {fromCol
                                          ? func.getLocalizedLabel(fromCol.label_i18n, param.locale, fromCol.slug)
                                          : param.watchedValues.fromColumnId}
                                    </span>
                                 </span>
                                 <ArrowRight
                                    size={14}
                                    className={transitions.direction_arrow}
                                 />
                                 <span
                                    className={columns.pill}
                                    style={{ backgroundColor: toCol?.color || '#64748b' }}
                                 >
                                    <span className={columns.pill_dot} />
                                    <span>
                                       {toCol
                                          ? func.getLocalizedLabel(toCol.label_i18n, param.locale, toCol.slug)
                                          : param.watchedValues.toColumnId}
                                    </span>
                                 </span>
                              </div>
                           );
                        })()}
                     </div>
                  ) : (
                     <>
                        <FormField
                           id="team-trans-from"
                           Icon={Columns3}
                           label={func.translateRoot(
                              'features.admin.kanban.transitions_panel.fields.from_column_label',
                           )}
                           required
                           error={func.resolveFieldError(param.errors.fromColumnId?.message)}
                        >
                           <select
                              id="team-trans-from"
                              {...func.register('fromColumnId')}
                           >
                              <option value="">
                                 {func.translateRoot('features.admin.kanban.transitions_panel.fields.select_column')}
                              </option>
                              {param.globalColumns.map((col) => (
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
                           id="team-trans-to"
                           Icon={Columns3}
                           label={func.translateRoot('features.admin.kanban.transitions_panel.fields.to_column_label')}
                           required
                           error={func.resolveFieldError(param.errors.toColumnId?.message)}
                        >
                           <select
                              id="team-trans-to"
                              {...func.register('toColumnId')}
                           >
                              <option value="">
                                 {func.translateRoot('features.admin.kanban.transitions_panel.fields.select_column')}
                              </option>
                              {param.globalColumns.map((col) => (
                                 <option
                                    key={col.id}
                                    value={col.id}
                                 >
                                    {func.getLocalizedLabel(col.label_i18n, param.locale, col.slug)} ({col.slug})
                                 </option>
                              ))}
                           </select>
                        </FormField>
                     </>
                  )}

                  <div className={modal.choice_section}>
                     <div className={modal.choice_header}>
                        <span className={modal.choice_label}>
                           {func.translateRoot('features.admin.kanban.transitions_panel.fields.allowed_roles_label')}
                        </span>
                        {param.errors.allowedRoles?.message && (
                           <span className={modal.choice_error}>
                              {func.resolveFieldError(param.errors.allowedRoles.message)}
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
                                    className={transitions.role_dot}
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
                        {func.translateRoot('features.admin.kanban.transitions_panel.fields.required_fields_label')}
                     </span>
                     <span className={modal.choice_hint}>
                        {func.translateRoot('features.admin.kanban.transitions_panel.fields.required_fields_hint')}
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
                           id="team-trans-prompt-en"
                           Icon={MessageSquare}
                           label={func.translateRoot('features.admin.kanban.transitions_panel.fields.prompt_en_label')}
                        >
                           <input
                              id="team-trans-prompt-en"
                              type="text"
                              placeholder={func.translateRoot(
                                 'features.admin.kanban.transitions_panel.fields.prompt_en_placeholder',
                              )}
                              {...func.register('promptEn')}
                           />
                        </FormField>

                        <FormField
                           id="team-trans-prompt-vi"
                           Icon={MessageSquare}
                           label={func.translateRoot('features.admin.kanban.transitions_panel.fields.prompt_vi_label')}
                        >
                           <input
                              id="team-trans-prompt-vi"
                              type="text"
                              placeholder={func.translateRoot(
                                 'features.admin.kanban.transitions_panel.fields.prompt_vi_placeholder',
                              )}
                              {...func.register('promptVi')}
                           />
                        </FormField>
                     </div>
                  )}

                  <label className={modal.toggle_box}>
                     <input
                        type="checkbox"
                        className={modal.checkbox}
                        {...func.register('isActive')}
                     />
                     <span className={modal.toggle_label}>
                        {func.translateRoot('features.admin.kanban.transitions_panel.fields.is_active_label')}
                     </span>
                  </label>
               </div>

               <div className={footer.wrapper}>
                  <button
                     type="button"
                     disabled={param.isPending}
                     className={footer.cancel_button}
                     onClick={func.closeOverrideModal}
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
            id={DELETE_TEAM_OVERRIDE_MODAL_ID}
            isLoading={param.isPending}
            title={func.translate('transitions_section.modals.delete_title')}
            message={func.translate('transitions_section.modals.delete_message')}
            cancelLabel={func.translateRoot('common.actions.cancel')}
            confirmLabel={func.translateRoot('common.actions.delete')}
            loadingLabel={func.translateRoot('common.actions.deleting_true')}
            onConfirm={func.handleConfirmDeleteOverride}
         />
      </div>
   );
};
