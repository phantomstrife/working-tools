'use client';

import Link from 'next/link';
import {
   ChevronDown,
   ChevronUp,
   FileText,
   Link2,
   Pencil,
   Plus,
   Power,
   Search,
   UserPlus,
   UsersRound,
   Workflow,
   X,
} from 'lucide-react';

import { FormField } from '@admin-web/components/form-field';
import { Modal } from '@admin-web/components/modal';
import { modalFormStyle } from '@admin-web/components/modal/form-style';
import { StatusBadge } from '@admin-web/components/status-badge';
import { AdminSubNav } from '@admin-web/features/admin/sub-nav';
import { ROUTE } from '@admin-web/routes/constants';

import { ROSTER_MODAL_ID, SAVE_TEAM_MODAL_ID } from './constants';
import { useLogic } from './use-logic';
import { useStyle } from './use-style';

import type * as Types from './type';

export const AdminTeamManager: AdminWeb.Component<Types.Properties> = (properties) => {
   const { state, param, func } = useLogic(properties);
   const { root, header, toolbar, list, card, roster, modal } = useStyle;
   const { form, grid, full_span, footer } = modalFormStyle;

   const nameField = func.register('name');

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

         <div className={toolbar.wrapper}>
            <Search className={toolbar.icon} />
            <input
               type="text"
               value={state.search}
               placeholder={func.translate('search_placeholder')}
               className={toolbar.input}
               onChange={(event) => func.setState(event.target.value, 'search')}
            />
         </div>

         <div className={list.wrapper}>
            {param.filteredTeams.length === 0 && (
               <div className={list.empty}>{func.translateRoot('components.datatable.no_record')}</div>
            )}

            {param.filteredTeams.map((team) => {
               const isExpanded = state.expandedTeamIds.includes(team.id);
               const leaders = team.members.filter((m) => m.role === 'leader');
               const members = team.members.filter((m) => m.role === 'member');

               return (
                  <div
                     key={team.id}
                     className={card.wrapper}
                  >
                     <div className={card.main}>
                        <div className={card.info}>
                           <div className={card.title_row}>
                              <span className={card.name}>{team.name}</span>
                              <span className={card.slug}>/{team.slug}</span>
                              <StatusBadge status={team.is_active ? 'ACTIVE' : 'INACTIVE'}>
                                 {func.translateRoot(`common.status.${team.is_active ? 'ACTIVE' : 'INACTIVE'}`)}
                              </StatusBadge>
                              <span className={card.workflow_pill({ configured: team.activeColumnCount > 0 })}>
                                 <Workflow size={12} />
                                 {team.activeColumnCount > 0
                                    ? func.translate('columns_configured', { count: team.activeColumnCount })
                                    : func.translate('no_columns_configured')}
                              </span>
                           </div>
                           {team.description && <p className={card.description}>{team.description}</p>}
                        </div>

                        <div className={card.actions}>
                           <Link
                              href={ROUTE.ADMIN.TEAM_WORKFLOW(team.id)}
                              className={card.action_btn({ variant: 'accent' })}
                           >
                              <Workflow size={14} />
                              <span>{func.translate('configure_workflow')}</span>
                           </Link>

                           <button
                              type="button"
                              className={card.action_btn({ variant: 'secondary' })}
                              onClick={() => func.openRosterModal(team)}
                           >
                              <UserPlus size={14} />
                              <span>{func.translate('manage_roster')}</span>
                           </button>

                           <button
                              type="button"
                              className={card.action_btn({ variant: 'secondary' })}
                              onClick={() => func.toggleExpand(team.id)}
                           >
                              {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                              <span>{func.translate('expand_roster', { count: team.members.length })}</span>
                           </button>

                           <button
                              type="button"
                              className={card.action_btn({ variant: 'secondary', disabled: param.isPending })}
                              onClick={() => func.handleQuickToggleActive(team)}
                              title={func.translate('fields.is_active_label')}
                           >
                              <Power size={14} />
                           </button>

                           <button
                              type="button"
                              className={card.action_btn({ variant: 'secondary' })}
                              onClick={() => func.openEditModal(team)}
                           >
                              <Pencil size={14} />
                           </button>
                        </div>
                     </div>

                     {isExpanded && (
                        <div className={roster.panel}>
                           <div className={roster.column}>
                              <span className={roster.heading}>
                                 {func.translate('leaders_heading', { count: leaders.length })}
                              </span>
                              {leaders.length === 0 ? (
                                 <span className={roster.empty}>{func.translate('empty_leaders')}</span>
                              ) : (
                                 <div className={roster.items}>
                                    {leaders.map((leader) => (
                                       <div
                                          key={leader.id}
                                          className={roster.member_row}
                                       >
                                          <div className={roster.member_info}>
                                             <span className={roster.member_name}>{leader.full_name}</span>
                                             <span className={roster.member_email}>{leader.email}</span>
                                          </div>
                                          <button
                                             type="button"
                                             aria-label="Remove from team"
                                             className={roster.remove_btn}
                                             onClick={() => func.handleQuickRemoveMember(team, leader.id)}
                                          >
                                             <X size={14} />
                                          </button>
                                       </div>
                                    ))}
                                 </div>
                              )}
                           </div>

                           <div className={roster.column}>
                              <span className={roster.heading}>
                                 {func.translate('members_heading', { count: members.length })}
                              </span>
                              {members.length === 0 ? (
                                 <span className={roster.empty}>{func.translate('empty_members')}</span>
                              ) : (
                                 <div className={roster.items}>
                                    {members.map((member) => (
                                       <div
                                          key={member.id}
                                          className={roster.member_row}
                                       >
                                          <div className={roster.member_info}>
                                             <span className={roster.member_name}>{member.full_name}</span>
                                             <span className={roster.member_email}>{member.email}</span>
                                          </div>
                                          <button
                                             type="button"
                                             aria-label="Remove from team"
                                             className={roster.remove_btn}
                                             onClick={() => func.handleQuickRemoveMember(team, member.id)}
                                          >
                                             <X size={14} />
                                          </button>
                                       </div>
                                    ))}
                                 </div>
                              )}
                           </div>
                        </div>
                     )}
                  </div>
               );
            })}
         </div>

         <Modal
            id={SAVE_TEAM_MODAL_ID}
            disabled={param.isPending}
            title={func.translate(state.editingTeam ? 'modals.edit_title' : 'modals.create_title')}
            description={func.translate(state.editingTeam ? 'modals.edit_desc' : 'modals.create_desc')}
            style={{ bodyClass: 'p-0', width: '38rem' }}
         >
            <form
               className={form}
               onSubmit={func.onSubmitTeam}
            >
               <div className={grid}>
                  <FormField
                     id="team-name"
                     Icon={UsersRound}
                     label={func.translate('fields.name_label')}
                     required
                     error={func.resolveFieldError(param.errors.name?.message)}
                  >
                     <input
                        id="team-name"
                        type="text"
                        placeholder={func.translate('fields.name_placeholder')}
                        {...nameField}
                        onChange={(event) => {
                           void nameField.onChange(event);
                           func.handleNameChange(event);
                        }}
                     />
                  </FormField>

                  <FormField
                     id="team-slug"
                     Icon={Link2}
                     label={func.translate('fields.slug_label')}
                     required
                     error={func.resolveFieldError(param.errors.slug?.message)}
                  >
                     <input
                        id="team-slug"
                        type="text"
                        placeholder={func.translate('fields.slug_placeholder')}
                        {...func.register('slug')}
                     />
                  </FormField>

                  <FormField
                     id="team-description"
                     className={full_span}
                     multiline
                     Icon={FileText}
                     label={func.translate('fields.description_label')}
                  >
                     <textarea
                        id="team-description"
                        rows={3}
                        placeholder={func.translate('fields.description_placeholder')}
                        {...func.register('description')}
                     />
                  </FormField>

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
                     onClick={func.closeTeamModal}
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

         <Modal
            id={ROSTER_MODAL_ID}
            disabled={param.isPending}
            title={func.translate('modals.roster_title', { team: state.rosterTeam?.name ?? '' })}
            description={func.translate('modals.roster_desc')}
            style={{ bodyClass: 'p-0', width: '44rem' }}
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
                     type="button"
                     disabled={param.isPending}
                     className={footer.submit_button({ disabled: param.isPending })}
                     onClick={func.handleSaveRoster}
                  >
                     {func.translateRoot(`common.actions.saving_${param.isPending}`)}
                  </button>
               </>
            )}
         >
            <div className={modal.roster_body}>
               <input
                  type="text"
                  value={state.rosterSearch}
                  placeholder={func.translate('fields.roster_search_placeholder')}
                  className={modal.roster_search}
                  onChange={(event) => func.setState(event.target.value, 'rosterSearch')}
               />

               <div className={modal.roster_group}>
                  <span className={modal.roster_group_title}>
                     {func.translate('fields.roster_leaders_section')} ({param.filteredRosterCandidates.leaders.length})
                  </span>
                  <div className={modal.roster_grid}>
                     {param.filteredRosterCandidates.leaders.map((acc) => (
                        <label
                           key={acc.id}
                           className={modal.roster_item}
                        >
                           <input
                              type="checkbox"
                              className={modal.checkbox}
                              checked={state.rosterAccountIds.includes(acc.id)}
                              onChange={() => func.toggleRosterAccount(acc.id)}
                           />
                           <div className={modal.roster_item_text}>
                              <span className={roster.member_name}>{acc.full_name}</span>
                              <span className={roster.member_email}>{acc.email}</span>
                           </div>
                        </label>
                     ))}
                  </div>
               </div>

               <div className={modal.roster_group}>
                  <span className={modal.roster_group_title}>
                     {func.translate('fields.roster_members_section')} ({param.filteredRosterCandidates.members.length})
                  </span>
                  <div className={modal.roster_grid}>
                     {param.filteredRosterCandidates.members.map((acc) => (
                        <label
                           key={acc.id}
                           className={modal.roster_item}
                        >
                           <input
                              type="checkbox"
                              className={modal.checkbox}
                              checked={state.rosterAccountIds.includes(acc.id)}
                              onChange={() => func.toggleRosterAccount(acc.id)}
                           />
                           <div className={modal.roster_item_text}>
                              <span className={roster.member_name}>{acc.full_name}</span>
                              <span className={roster.member_email}>{acc.email}</span>
                           </div>
                        </label>
                     ))}
                  </div>
               </div>
            </div>
         </Modal>
      </div>
   );
};
