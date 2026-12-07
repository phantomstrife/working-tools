'use client';

import { Code2, FileText, Globe, Lock, Plus, Shield, Users } from 'lucide-react';

import { ConfirmModal } from '@admin-web/components/confirm-modal';
import { FormField } from '@admin-web/components/form-field';
import { Modal } from '@admin-web/components/modal';
import { modalFormStyle } from '@admin-web/components/modal/form-style';
import { RowActions } from '@admin-web/components/row-actions';
import { StatusBadge } from '@admin-web/components/status-badge';
import { AdminSubNav } from '@admin-web/features/admin/sub-nav';

import { DELETE_ROLE_MODAL_ID, SAVE_ROLE_MODAL_ID } from './constants';
import { useLogic } from './use-logic';
import { useStyle } from './use-style';

import type * as Types from './type';

export const AdminRoleManager: AdminWeb.Component<Types.Properties> = (properties) => {
   const { state, param, func } = useLogic(properties);
   const { root, header, presets, grid: gridStyle, form: formStyle } = useStyle;
   const { form, grid, full_span, footer } = modalFormStyle;

   const labelEnField = func.register('labelEn');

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
               onClick={() => func.openCreateModal()}
            >
               <Plus size={16} />
               <span>{func.translate('create_button')}</span>
            </button>
         </div>

         {param.availablePresets.length > 0 && (
            <div className={presets.bar}>
               <span className={presets.label}>{func.translate('quick_presets')}:</span>
               {param.availablePresets.map((preset) => (
                  <button
                     key={preset.key}
                     type="button"
                     className={presets.btn}
                     onClick={() => func.openCreateModal(preset)}
                  >
                     <span
                        className={presets.dot}
                        style={{ backgroundColor: preset.color }}
                     />
                     <span>+ {param.locale === 'vi' ? preset.labelVi : preset.labelEn}</span>
                  </button>
               ))}
            </div>
         )}

         <div className={gridStyle.list}>
            {param.roles.map((role) => (
               <article
                  key={role.id}
                  className={gridStyle.card}
               >
                  <div className={gridStyle.top}>
                     <div className={gridStyle.title_group}>
                        <span className={gridStyle.pill}>
                           <span
                              className={presets.dot}
                              style={{ backgroundColor: role.color }}
                           />
                           <span>{func.formatRoleLabel(role)}</span>
                        </span>
                        <span className={gridStyle.code}>{role.code}</span>
                     </div>

                     {role.is_system ? (
                        <span className={gridStyle.system_badge}>
                           <Lock size={10} />
                           <span>{func.translate('system_fixed')}</span>
                        </span>
                     ) : (
                        <StatusBadge status={role.is_active ? 'ACTIVE' : 'INACTIVE'}>
                           {func.translateRoot(`common.status.${role.is_active ? 'ACTIVE' : 'INACTIVE'}`)}
                        </StatusBadge>
                     )}
                  </div>

                  {role.description && <p className={gridStyle.desc}>{role.description}</p>}

                  <div className={gridStyle.perms_list}>
                     <span className={role.can_view_team_tasks ? gridStyle.perm_on : gridStyle.perm_off}>
                        {func.translate('permissions.view_team_tasks')}
                     </span>
                     <span className={role.can_manage_team_tasks ? gridStyle.perm_on : gridStyle.perm_off}>
                        {func.translate('permissions.manage_team_tasks')}
                     </span>
                     <span className={role.can_access_sticky_notes ? gridStyle.perm_on : gridStyle.perm_off}>
                        {func.translate('permissions.access_sticky_notes')}
                     </span>
                     <span className={role.can_manage_workflow ? gridStyle.perm_on : gridStyle.perm_off}>
                        {func.translate('permissions.manage_workflow')}
                     </span>
                  </div>

                  <div className={gridStyle.footer}>
                     <span className={gridStyle.meta}>
                        <Users size={13} />
                        <span>{func.translate('accounts_count', { count: role.accountCount })}</span>
                     </span>

                     {!role.is_system && (
                        <div className={gridStyle.actions}>
                           <RowActions
                              editLabel={func.translateRoot('common.actions.edit')}
                              deleteLabel={func.translateRoot('common.actions.delete')}
                              onEdit={() => func.openEditModal(role)}
                              onDelete={() => func.openDeleteModal(role)}
                           />
                        </div>
                     )}
                  </div>
               </article>
            ))}
         </div>

         <Modal
            id={SAVE_ROLE_MODAL_ID}
            disabled={param.isPending}
            title={state.editingRole ? func.translate('modal.edit_title') : func.translate('modal.create_title')}
            description={func.translate('modal.description')}
            style={{ width: '44rem' }}
            footer={(close) => (
               <>
                  <button
                     type="button"
                     disabled={param.isPending}
                     className={footer.cancel_button}
                     onClick={close}
                  >
                     {func.translateRoot('common.actions.cancel')}
                  </button>
                  <button
                     type="submit"
                     form="admin-role-save-form"
                     disabled={param.isPending}
                     className={footer.submit_button({ disabled: param.isPending })}
                  >
                     {state.editingRole
                        ? func.translateRoot(`common.actions.saving_${param.isPending}`)
                        : func.translateRoot(`common.actions.creating_${param.isPending}`)}
                  </button>
               </>
            )}
         >
            <form
               id="admin-role-save-form"
               className={form}
               onSubmit={func.handleSubmit}
            >
               <div className={grid}>
                  <FormField
                     id="role-label-en"
                     Icon={Globe}
                     label={func.translate('fields.label_en')}
                     required
                     error={func.fieldError(param.errors.labelEn?.message)}
                  >
                     <input
                        id="role-label-en"
                        type="text"
                        placeholder="e.g., QA Reviewer"
                        className={formStyle.input}
                        {...labelEnField}
                        onBlur={(event) => {
                           void labelEnField.onBlur(event);
                           func.handleLabelEnBlur(event.target.value);
                        }}
                     />
                  </FormField>

                  <FormField
                     id="role-label-vi"
                     Icon={Globe}
                     label={func.translate('fields.label_vi')}
                     required
                     error={func.fieldError(param.errors.labelVi?.message)}
                  >
                     <input
                        id="role-label-vi"
                        type="text"
                        placeholder="VD: Kiểm duyệt chất lượng (QA)"
                        className={formStyle.input}
                        {...func.register('labelVi')}
                     />
                  </FormField>

                  <FormField
                     id="role-code"
                     Icon={Code2}
                     label={func.translate('fields.code')}
                     required
                     hint={func.translate('fields.code_hint')}
                     error={func.fieldError(param.errors.code?.message)}
                  >
                     <input
                        id="role-code"
                        type="text"
                        placeholder="qa_reviewer"
                        className={formStyle.input}
                        {...func.register('code')}
                     />
                  </FormField>

                  <FormField
                     id="role-base"
                     Icon={Shield}
                     label={func.translate('fields.base_role')}
                  >
                     <select
                        id="role-base"
                        className={formStyle.select}
                        {...func.register('baseRole')}
                     >
                        <option value="member">{func.translate('fields.base_member')}</option>
                        <option value="leader">{func.translate('fields.base_leader')}</option>
                     </select>
                  </FormField>

                  <FormField
                     id="role-description"
                     className={full_span}
                     multiline
                     Icon={FileText}
                     label={func.translate('fields.description')}
                  >
                     <textarea
                        id="role-description"
                        rows={2}
                        className={formStyle.textarea}
                        {...func.register('description')}
                     />
                  </FormField>

                  <div className={formStyle.swatches}>
                     <span className={formStyle.swatches_label}>{func.translate('fields.color')}</span>
                     <div className={formStyle.swatches_row}>
                        {param.swatches.map((hex) => (
                           <button
                              key={hex}
                              type="button"
                              aria-label={hex}
                              className={formStyle.swatch({ selected: param.watchedColor === hex })}
                              style={{ backgroundColor: hex }}
                              onClick={() => func.setColor(hex)}
                           />
                        ))}
                     </div>
                  </div>

                  <div className={formStyle.perms_box}>
                     <span className={formStyle.perms_title}>{func.translate('fields.capabilities')}</span>

                     <label className={formStyle.check_item}>
                        <input
                           type="checkbox"
                           {...func.register('canViewTeamTasks')}
                        />
                        <span>
                           <strong>{func.translate('permissions.view_team_tasks')}</strong>
                           <span className={formStyle.check_desc}>
                              {func.translate('permissions.view_team_tasks_desc')}
                           </span>
                        </span>
                     </label>

                     <label className={formStyle.check_item}>
                        <input
                           type="checkbox"
                           {...func.register('canManageTeamTasks')}
                        />
                        <span>
                           <strong>{func.translate('permissions.manage_team_tasks')}</strong>
                           <span className={formStyle.check_desc}>
                              {func.translate('permissions.manage_team_tasks_desc')}
                           </span>
                        </span>
                     </label>

                     <label className={formStyle.check_item}>
                        <input
                           type="checkbox"
                           {...func.register('canAccessStickyNotes')}
                        />
                        <span>
                           <strong>{func.translate('permissions.access_sticky_notes')}</strong>
                           <span className={formStyle.check_desc}>
                              {func.translate('permissions.access_sticky_notes_desc')}
                           </span>
                        </span>
                     </label>

                     <label className={formStyle.check_item}>
                        <input
                           type="checkbox"
                           {...func.register('canManageWorkflow')}
                        />
                        <span>
                           <strong>{func.translate('permissions.manage_workflow')}</strong>
                           <span className={formStyle.check_desc}>
                              {func.translate('permissions.manage_workflow_desc')}
                           </span>
                        </span>
                     </label>

                     <label className={formStyle.check_item}>
                        <input
                           type="checkbox"
                           {...func.register('isActive')}
                        />
                        <span>
                           <strong>{func.translate('fields.is_active')}</strong>
                        </span>
                     </label>
                  </div>
               </div>
            </form>
         </Modal>

         <ConfirmModal
            id={DELETE_ROLE_MODAL_ID}
            title={func.translate('delete_modal.title')}
            description={func.translate('delete_modal.description')}
            message={func.translate('delete_modal.message', {
               name: state.deletingRole ? func.formatRoleLabel(state.deletingRole) : '',
            })}
            cancelLabel={func.translateRoot('common.actions.cancel')}
            confirmLabel={func.translateRoot('common.actions.deleting_false')}
            loadingLabel={func.translateRoot('common.actions.deleting_true')}
            isLoading={param.isPending}
            onConfirm={func.handleConfirmDelete}
         />
      </div>
   );
};
