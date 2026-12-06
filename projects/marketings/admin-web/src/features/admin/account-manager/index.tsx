'use client';

import { Lock, Mail, Shield, User, UserPlus } from 'lucide-react';

import { DataTable } from '@admin-web/components/datatable';
import { FormField } from '@admin-web/components/form-field';
import { Modal } from '@admin-web/components/modal';
import { modalFormStyle } from '@admin-web/components/modal/form-style';
import { RowActions } from '@admin-web/components/row-actions';
import { StatusBadge } from '@admin-web/components/status-badge';
import { AdminSubNav } from '@admin-web/features/admin/sub-nav';

import { CREATE_ACCOUNT_MODAL_ID, EDIT_ACCOUNT_MODAL_ID } from './constants';
import { useLogic } from './use-logic';
import { useStyle } from './use-style';

import type * as Types from './type';

export const AdminAccountManager: AdminWeb.Component<Types.Properties> = (properties) => {
   const { state, param, func } = useLogic(properties);
   const { root, header, cell, modal } = useStyle;
   const { form, grid, full_span, footer } = modalFormStyle;

   return (
      <div className={root.wrapper}>
         <AdminSubNav />

         <div className={header.wrapper}>
            <h1 className={header.title}>{func.translate('title')}</h1>
            <p className={header.subtitle}>{func.translate('subtitle')}</p>
         </div>

         <DataTable<Types.AccountWithTeams>
            title={func.translate('title')}
            data={param.filteredAccounts}
            totalCount={param.filteredAccounts.length}
            tools={[
               {
                  key: 'create-account',
                  label: func.translate('create_button'),
                  icon: UserPlus,
                  variant: 'primary',
                  onClick: func.openCreateModal,
               },
            ]}
            searchTool={{
               value: state.search,
               placeholder: func.translate('search_placeholder'),
               onChange: (event) => func.setState(event.target.value, 'search'),
            }}
            filterTools={[
               {
                  value: state.roleFilter,
                  onChange: (event) => func.setState(event.target.value, 'roleFilter'),
                  options: [
                     {
                        label: func.translate('filters.role_group'),
                        options: param.roles.map((role) => ({
                           value: role.code,
                           label: func.getRoleLabel(role.code, role),
                        })),
                     },
                  ],
               },
               {
                  value: state.statusFilter,
                  onChange: (event) => func.setState(event.target.value, 'statusFilter'),
                  options: [
                     {
                        label: func.translate('filters.status_group'),
                        options: [
                           { value: 'active', label: func.translate('filters.active') },
                           { value: 'inactive', label: func.translate('filters.inactive') },
                        ],
                     },
                  ],
               },
               {
                  value: state.teamFilter,
                  onChange: (event) => func.setState(event.target.value, 'teamFilter'),
                  options: [
                     {
                        label: func.translate('filters.team_group'),
                        options: param.teams.map((team) => ({
                           value: team.id,
                           label: team.name,
                        })),
                     },
                  ],
               },
            ]}
            columns={[
               {
                  key: 'full_name',
                  header: func.translate('columns.user'),
                  render: (row) => (
                     <div className={cell.user_box}>
                        <div className={cell.name_row}>
                           <span className={cell.name}>{row.full_name}</span>
                           {row.id === param.currentAdminId && (
                              <span className={cell.you_badge}>{func.translate('you_badge')}</span>
                           )}
                        </div>
                        <span className={cell.email}>{row.email}</span>
                     </div>
                  ),
               },
               {
                  key: 'role',
                  header: func.translate('columns.role'),
                  render: (row) => {
                     const code = row.role_code || row.role;
                     return (
                        <span className={cell.role_badge}>
                           <span
                              className={cell.role_dot}
                              style={{ backgroundColor: func.getRoleColor(code, row.roleProfile) }}
                           />
                           <span>{func.getRoleLabel(code, row.roleProfile)}</span>
                        </span>
                     );
                  },
               },
               {
                  key: 'teams',
                  header: func.translate('columns.teams'),
                  render: (row) =>
                     row.teams.length > 0 ? (
                        <div className={cell.teams_wrap}>
                           {row.teams.map((team) => (
                              <span
                                 key={team.id}
                                 className={cell.team_pill}
                              >
                                 {team.name}
                              </span>
                           ))}
                        </div>
                     ) : (
                        <span className={cell.muted}>{func.translate('no_teams')}</span>
                     ),
               },
               {
                  key: 'is_active',
                  header: func.translate('columns.status'),
                  render: (row) => (
                     <StatusBadge status={row.is_active ? 'ACTIVE' : 'INACTIVE'}>
                        {func.translateRoot(`common.status.${row.is_active ? 'ACTIVE' : 'INACTIVE'}`)}
                     </StatusBadge>
                  ),
               },
               {
                  key: 'created_at',
                  header: func.translate('columns.created_at'),
                  render: (row) => (
                     <span className={cell.date}>
                        {new Date(row.created_at).toLocaleDateString('vi-VN', {
                           timeZone: 'Asia/Ho_Chi_Minh',
                        })}
                     </span>
                  ),
               },
               {
                  key: 'actions',
                  header: func.translate('columns.actions'),
                  align: 'right',
                  render: (row) => (
                     <RowActions
                        editLabel={func.translateRoot('common.actions.edit')}
                        onEdit={() => func.openEditModal(row)}
                     />
                  ),
               },
            ]}
         />

         <Modal
            id={CREATE_ACCOUNT_MODAL_ID}
            disabled={param.isPending}
            title={func.translate('modals.create_title')}
            description={func.translate('modals.create_desc')}
            style={{ bodyClass: 'p-0', width: '42rem' }}
         >
            <form
               className={form}
               onSubmit={func.onSubmitCreate}
            >
               <div className={grid}>
                  <div className={modal.mode_row}>
                     <button
                        type="button"
                        className={modal.mode_tab({ active: param.selectedMode === 'create_password' })}
                        onClick={() => func.setCreateMode('create_password')}
                     >
                        {func.translate('fields.mode_create_password')}
                     </button>
                     <button
                        type="button"
                        className={modal.mode_tab({ active: param.selectedMode === 'invite_email' })}
                        onClick={() => func.setCreateMode('invite_email')}
                     >
                        {func.translate('fields.mode_invite_email')}
                     </button>
                  </div>

                  <FormField
                     id="create-account-email"
                     Icon={Mail}
                     label={func.translate('fields.email_label')}
                     required
                     error={func.resolveFieldError(param.createErrors.email?.message)}
                  >
                     <input
                        id="create-account-email"
                        type="email"
                        placeholder={func.translate('fields.email_placeholder')}
                        {...func.createRegister('email')}
                     />
                  </FormField>

                  <FormField
                     id="create-account-name"
                     Icon={User}
                     label={func.translate('fields.full_name_label')}
                     required
                     error={func.resolveFieldError(param.createErrors.fullName?.message)}
                  >
                     <input
                        id="create-account-name"
                        type="text"
                        placeholder={func.translate('fields.full_name_placeholder')}
                        {...func.createRegister('fullName')}
                     />
                  </FormField>

                  <FormField
                     id="create-account-role"
                     className={param.selectedMode === 'invite_email' ? full_span : undefined}
                     Icon={Shield}
                     label={func.translate('fields.role_label')}
                     required
                     error={func.resolveFieldError(param.createErrors.roleCode?.message)}
                  >
                     <select
                        id="create-account-role"
                        {...func.createRegister('roleCode')}
                     >
                        {param.activeRoles.map((role) => (
                           <option
                              key={role.code}
                              value={role.code}
                           >
                              {func.getRoleLabel(role.code, role)}
                           </option>
                        ))}
                     </select>
                  </FormField>

                  {param.selectedMode === 'create_password' && (
                     <FormField
                        id="create-account-password"
                        Icon={Lock}
                        label={func.translate('fields.password_label')}
                        required
                        error={func.resolveFieldError(param.createErrors.password?.message)}
                     >
                        <input
                           id="create-account-password"
                           type="password"
                           placeholder={func.translate('fields.password_placeholder')}
                           {...func.createRegister('password')}
                        />
                     </FormField>
                  )}

                  <div className={modal.section_box}>
                     <span className={modal.section_label}>{func.translate('fields.teams_label')}</span>
                     {param.activeTeams.length === 0 ? (
                        <span className={cell.muted}>{func.translate('fields.teams_empty')}</span>
                     ) : (
                        <div className={modal.teams_grid}>
                           {param.activeTeams.map((team) => (
                              <label
                                 key={team.id}
                                 className={modal.team_item}
                              >
                                 <input
                                    type="checkbox"
                                    className={modal.checkbox}
                                    checked={state.createTeamIds.includes(team.id)}
                                    onChange={() => func.toggleCreateTeam(team.id)}
                                 />
                                 <span className={modal.team_name}>{team.name}</span>
                              </label>
                           ))}
                        </div>
                     )}
                  </div>
               </div>

               <div className={footer.wrapper}>
                  <button
                     type="button"
                     disabled={param.isPending}
                     className={footer.cancel_button}
                     onClick={func.closeCreateModal}
                  >
                     {func.translateRoot('common.actions.cancel')}
                  </button>
                  <button
                     type="submit"
                     disabled={param.isPending}
                     className={footer.submit_button({ disabled: param.isPending })}
                  >
                     {func.translateRoot(`common.actions.creating_${param.isPending}`)}
                  </button>
               </div>
            </form>
         </Modal>

         <Modal
            id={EDIT_ACCOUNT_MODAL_ID}
            disabled={param.isPending}
            title={func.translate('modals.edit_title')}
            description={func.translate('modals.edit_desc')}
            style={{ bodyClass: 'p-0', width: '42rem' }}
         >
            <form
               className={form}
               onSubmit={func.onSubmitEdit}
            >
               <div className={grid}>
                  {param.isEditingSelf && (
                     <div className={modal.warning_box}>{func.translate('fields.self_guard_warning')}</div>
                  )}

                  <FormField
                     id="edit-account-name"
                     Icon={User}
                     label={func.translate('fields.full_name_label')}
                     required
                     error={func.resolveFieldError(param.editErrors.fullName?.message)}
                  >
                     <input
                        id="edit-account-name"
                        type="text"
                        {...func.editRegister('fullName')}
                     />
                  </FormField>

                  <FormField
                     id="edit-account-role"
                     Icon={Shield}
                     label={func.translate('fields.role_label')}
                     required
                     error={func.resolveFieldError(param.editErrors.roleCode?.message)}
                  >
                     <select
                        id="edit-account-role"
                        disabled={param.isEditingSelf}
                        {...func.editRegister('roleCode')}
                     >
                        {param.editRoleChoices.map((role) => (
                           <option
                              key={role.code}
                              value={role.code}
                           >
                              {func.getRoleLabel(role.code, role)}
                           </option>
                        ))}
                     </select>
                  </FormField>

                  <label className={modal.toggle_box}>
                     <input
                        type="checkbox"
                        className={modal.checkbox}
                        disabled={param.isEditingSelf}
                        {...func.editRegister('isActive')}
                     />
                     <div className={modal.toggle_text}>
                        <span className={modal.toggle_title}>{func.translate('fields.is_active_label')}</span>
                        <span className={modal.toggle_desc}>{func.translate('fields.is_active_desc')}</span>
                     </div>
                  </label>

                  <div className={modal.section_box}>
                     <span className={modal.section_label}>{func.translate('fields.teams_label')}</span>
                     {param.teams.length === 0 ? (
                        <span className={cell.muted}>{func.translate('fields.teams_empty')}</span>
                     ) : (
                        <div className={modal.teams_grid}>
                           {param.teams.map((team) => (
                              <label
                                 key={team.id}
                                 className={modal.team_item}
                              >
                                 <input
                                    type="checkbox"
                                    className={modal.checkbox}
                                    checked={state.editTeamIds.includes(team.id)}
                                    onChange={() => func.toggleEditTeam(team.id)}
                                 />
                                 <span className={modal.team_name}>{team.name}</span>
                              </label>
                           ))}
                        </div>
                     )}
                  </div>
               </div>

               <div className={footer.wrapper}>
                  <button
                     type="button"
                     disabled={param.isPending}
                     className={footer.cancel_button}
                     onClick={func.closeEditModal}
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
      </div>
   );
};
