'use client';

import Link from 'next/link';
import {
   AlertTriangle,
   ArrowRight,
   Calendar,
   CheckCircle2,
   CheckSquare,
   Clock,
   FileText,
   Flag,
   GripVertical,
   Kanban,
   Layers,
   Loader2,
   Lock,
   MessageSquare,
   Paperclip,
   Pencil,
   Plus,
   Radio,
   Send,
   ShieldCheck,
   StickyNote,
   Tag,
   Trash2,
   User,
   UserCheck,
   Workflow,
   X,
} from 'lucide-react';

import { ConfirmModal } from '@admin-web/components/confirm-modal';
import { FormField } from '@admin-web/components/form-field';
import { LiveBadge } from '@admin-web/components/live-badge';
import { Modal } from '@admin-web/components/modal';
import { modalFormStyle } from '@admin-web/components/modal/form-style';
import { TaskAttachmentUploader } from '@admin-web/components/task-attachment-uploader';
import { getLocalizedLabel } from '@admin-web/constants/marketing-workflow';
import { ROUTE } from '@admin-web/routes/constants';

import {
   formatSubmittedTimestamp,
   getChecklistProgress,
   isTaskOverdue,
   TASK_DELETE_MODAL_ID,
   TASK_DETAIL_MODAL_ID,
   TASK_SAVE_MODAL_ID,
   TASK_TRANSITION_MODAL_ID,
} from './constants';
import { useLogic } from './use-logic';
import { useStyle } from './use-style';

import type * as Types from './type';

export const KanbanBoard: AdminWeb.Component<Types.Properties> = (properties) => {
   const { state, param, func } = useLogic(properties);
   const { root, header, banner, controls, empty, board, card, transition, detail, form: formStyle } =
      useStyle;
   const { form: modalForm, grid, full_span, footer } = modalFormStyle;

   const isLeaderView = param.mode === 'leader';
   const canCreateTask =
      param.canManageTasks &&
      Boolean(param.selectedTeam) &&
      param.columns.length > 0 &&
      (param.isSuperAdmin || param.stickyNotes.length > 0);

   const detailTask = param.activeDetailTask;
   const detailTaskColumn = detailTask ? (param.columnMap.get(detailTask.column_id) ?? null) : null;
   const detailChecklist = detailTask?.checklist ?? [];
   const detailChecklistProgress = getChecklistProgress(detailChecklist);

   const workflowConfigHref = param.selectedTeam
      ? param.isSuperAdmin
         ? ROUTE.ADMIN.KANBAN
         : `${ROUTE.LEADER.WORKFLOW}?teamId=${param.selectedTeam.id}`
      : ROUTE.ADMIN.KANBAN;

   return (
      <div className={root.wrapper}>
         <div className={header.row}>
            <div className={header.text}>
               <div className={header.title_row}>
                  <h1 className={header.title}>
                     {func.translate(isLeaderView ? 'leader_title' : 'member_title')}
                  </h1>
                  {param.selectedTeam && param.columns.length > 0 && (
                     <LiveBadge status={param.realtimeStatus} />
                  )}
               </div>
               <p className={header.subtitle}>
                  {func.translate(isLeaderView ? 'leader_subtitle' : 'member_subtitle')}
               </p>
            </div>

            <div className={header.actions}>
               {param.teams.length > 0 && param.selectedTeam && (
                  <select
                     aria-label={func.translate('team_switcher')}
                     value={param.selectedTeam.id}
                     className={header.team_select}
                     onChange={(event) => func.handleTeamChange(event.target.value)}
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
               )}

               {param.canConfigureWorkflow && param.selectedTeam && (
                  <Link
                     href={
                        param.isSuperAdmin
                           ? ROUTE.ADMIN.TEAM_WORKFLOW(param.selectedTeam.id)
                           : `${ROUTE.LEADER.WORKFLOW}?teamId=${param.selectedTeam.id}`
                     }
                     className={header.workflow_link}
                  >
                     <Workflow size={14} />
                     <span>{func.translate('configure_workflow')}</span>
                  </Link>
               )}

               {param.canManageTasks && (
                  <button
                     type="button"
                     disabled={!canCreateTask}
                     className={header.create_btn({ disabled: !canCreateTask })}
                     onClick={func.openCreateModal}
                  >
                     <Plus size={16} />
                     <span>{func.translate('create_task')}</span>
                  </button>
               )}
            </div>
         </div>

         {!param.selectedTeam ? (
            <div className={empty.card}>
               <h2 className={empty.title}>{func.translate('empty.no_teams_title')}</h2>
               <p className={empty.subtitle}>{func.translate('empty.no_teams_desc')}</p>
            </div>
         ) : param.columns.length === 0 ? (
            <div className={empty.card}>
               <h2 className={empty.title}>{func.translate('empty.no_columns_title')}</h2>
               <p className={empty.subtitle}>{func.translate('empty.no_columns_desc')}</p>
               {param.canConfigureWorkflow && (
                  <Link
                     href={
                        param.isSuperAdmin
                           ? ROUTE.ADMIN.TEAM_WORKFLOW(param.selectedTeam.id)
                           : `${ROUTE.LEADER.WORKFLOW}?teamId=${param.selectedTeam.id}`
                     }
                     className={empty.link}
                  >
                     <Workflow size={15} />
                     <span>{func.translate('configure_workflow')}</span>
                  </Link>
               )}
            </div>
         ) : (
            <>
               {param.hasNoActiveTransitions && (
                  <div className={banner.warning}>
                     <div className={banner.warning_left}>
                        <AlertTriangle
                           size={18}
                           className={banner.warning_icon}
                        />
                        <div className={banner.warning_text}>
                           <span className={banner.warning_title}>
                              {func.translate('no_rules_banner.title')}
                           </span>
                           <span className={banner.warning_desc}>
                              {func.translate('no_rules_banner.desc')}
                           </span>
                        </div>
                     </div>
                     {param.canConfigureWorkflow && (
                        <Link
                           href={workflowConfigHref}
                           className={banner.warning_link}
                        >
                           <Workflow size={14} />
                           <span>{func.translate('no_rules_banner.action')}</span>
                        </Link>
                     )}
                  </div>
               )}

               <div className={controls.bar}>
                  <div className={controls.left}>
                     <input
                        type="search"
                        value={state.search}
                        placeholder={func.translate('search_placeholder')}
                        className={controls.search_input}
                        onChange={(event) => func.setState(event.target.value, 'search')}
                     />

                     {isLeaderView && param.roster.length > 0 && (
                        <select
                           value={state.assigneeFilter}
                           className={controls.filter_select}
                           onChange={(event) => func.setState(event.target.value, 'assigneeFilter')}
                        >
                           <option value="">{func.translate('all_assignees')}</option>
                           {param.roster.map((member) => (
                              <option
                                 key={member.id}
                                 value={member.id}
                              >
                                 {member.full_name}
                              </option>
                           ))}
                        </select>
                     )}

                     <select
                        value={state.priorityFilter}
                        className={controls.filter_select}
                        onChange={(event) => func.setState(event.target.value, 'priorityFilter')}
                     >
                        <option value="">{func.translate('all_priorities')}</option>
                        {param.priorities.map((priority) => (
                           <option
                              key={priority}
                              value={priority}
                           >
                              {func.translateRoot(`common.task_priority.${priority}`)}
                           </option>
                        ))}
                     </select>

                     <select
                        value={state.typeFilter}
                        className={controls.filter_select}
                        onChange={(event) => func.setState(event.target.value, 'typeFilter')}
                     >
                        <option value="">{func.translate('all_types')}</option>
                        {param.taskTypes.map((taskType) => (
                           <option
                              key={taskType}
                              value={taskType}
                           >
                              {func.translateRoot(`common.task_type.${taskType}`)}
                           </option>
                        ))}
                     </select>
                  </div>

                  <span className={controls.hint}>
                     <ShieldCheck size={14} />
                     <span>{func.translate('jira_rule_hint')}</span>
                  </span>
               </div>

               <div className={board.scroll}>
                  {param.columns.map((column) => {
                     const columnTasks = param.tasksByColumn.get(column.columnId) ?? [];
                     const dropState = func.getColumnDropState(column.columnId);

                     return (
                        <section
                           key={column.columnId}
                           className={board.column({ dropState })}
                           onDragOver={(event) => func.handleColumnDragOver(event, column.columnId)}
                           onDrop={(event) => func.handleColumnDrop(event, column.columnId)}
                        >
                           <header className={board.col_header}>
                              <div className={board.col_title_row}>
                                 <div className={board.col_title_left}>
                                    <span
                                       className={board.color_dot}
                                       style={{ backgroundColor: column.color }}
                                    />
                                    <h2 className={board.col_title}>{func.formatColLabel(column)}</h2>
                                 </div>
                                 <span className={board.col_count}>{columnTasks.length}</span>
                              </div>

                              <div className={board.col_flags}>
                                 {column.is_initial && (
                                    <span className={board.col_flag({ kind: 'initial' })}>
                                       {func.translate('flags.initial')}
                                    </span>
                                 )}
                                 {column.is_submit_column && (
                                    <span className={board.col_flag({ kind: 'submit' })}>
                                       {func.translate('flags.submit')}
                                    </span>
                                 )}
                                 {column.is_terminal && (
                                    <span className={board.col_flag({ kind: 'terminal' })}>
                                       {func.translate('flags.terminal')}
                                    </span>
                                 )}
                              </div>

                              {(dropState === 'allowed' || dropState === 'allowedOver') && (
                                 <span className={board.drop_hint_allowed}>
                                    <ArrowRight size={12} />
                                    <span>{func.translate('drop.allowed')}</span>
                                 </span>
                              )}
                              {dropState === 'blocked' && (
                                 <span className={board.drop_hint_blocked}>
                                    <Lock size={12} />
                                    <span>{func.translate('drop.blocked')}</span>
                                 </span>
                              )}
                           </header>

                           <div className={board.col_body}>
                              {columnTasks.length === 0 ? (
                                 <div className={board.col_empty}>{func.translate('empty_column')}</div>
                              ) : (
                                 columnTasks.map((task) => {
                                    const overdue = isTaskOverdue(task.deadline, column.is_terminal);
                                    const isMoving = param.isPending && state.movingTaskId === task.id;
                                    const checkProgress = getChecklistProgress(task.checklist ?? []);
                                    const visibleLabels = (task.labels ?? []).slice(0, 3);
                                    const extraLabelsCount = Math.max(0, (task.labels ?? []).length - 3);

                                    return (
                                       <div
                                          key={task.id}
                                          draggable={!isMoving}
                                          className={card.wrapper({
                                             dragging: state.draggingTaskId === task.id,
                                             moving: isMoving,
                                             draggable: !isMoving,
                                          })}
                                          onDragStart={(event) => func.handleDragStart(event, task)}
                                          onDragEnd={func.handleDragEnd}
                                       >
                                          <div className={card.header_bar}>
                                             <div className={card.badges_left}>
                                                {task.task_key && (
                                                   <span className={card.key_badge}>{task.task_key}</span>
                                                )}
                                                <span className={card.type_badge({ taskType: task.task_type })}>
                                                   {func.translateRoot(`common.task_type.${task.task_type}`)}
                                                </span>
                                                <span
                                                   className={card.priority_badge({
                                                      priority: task.priority,
                                                   })}
                                                >
                                                   <Flag size={9} />
                                                   <span>
                                                      {func.translateRoot(
                                                         `common.task_priority.${task.priority}`,
                                                      )}
                                                   </span>
                                                </span>
                                             </div>

                                             <div className={card.card_actions}>
                                                {param.canManageTasks && (
                                                   <>
                                                      <button
                                                         type="button"
                                                         title={func.translateRoot('common.actions.edit')}
                                                         aria-label={func.translateRoot('common.actions.edit')}
                                                         className={card.icon_btn}
                                                         onClick={(event) => {
                                                            event.stopPropagation();
                                                            func.openEditModal(task);
                                                         }}
                                                      >
                                                         <Pencil size={13} />
                                                      </button>
                                                      <button
                                                         type="button"
                                                         title={func.translateRoot('common.actions.delete')}
                                                         aria-label={func.translateRoot(
                                                            'common.actions.delete',
                                                         )}
                                                         className={card.delete_icon_btn}
                                                         onClick={(event) => {
                                                            event.stopPropagation();
                                                            func.openDeleteModal(task);
                                                         }}
                                                      >
                                                         <Trash2 size={13} />
                                                      </button>
                                                   </>
                                                )}
                                                <GripVertical
                                                   size={14}
                                                   className={card.grip}
                                                />
                                             </div>
                                          </div>

                                          <button
                                             type="button"
                                             className={card.title_btn}
                                             onClick={() => func.openDetailModal(task)}
                                          >
                                             {task.title}
                                          </button>

                                          {isLeaderView && task.stickyNote && (
                                             <span className={card.note_badge}>
                                                <StickyNote size={10} />
                                                <span>{task.stickyNote.title}</span>
                                             </span>
                                          )}

                                          {visibleLabels.length > 0 && (
                                             <div className={card.labels_row}>
                                                {visibleLabels.map((label) => (
                                                   <span
                                                      key={label}
                                                      className={card.label_pill}
                                                   >
                                                      #{label}
                                                   </span>
                                                ))}
                                                {extraLabelsCount > 0 && (
                                                   <span className={card.label_pill}>+{extraLabelsCount}</span>
                                                )}
                                             </div>
                                          )}

                                          <div className={card.meta_row}>
                                             <span className={overdue ? card.overdue_chip : card.date_chip}>
                                                <Calendar size={11} />
                                                <span>
                                                   {task.start_date} → {task.deadline}
                                                </span>
                                             </span>

                                             {task.air_date && (
                                                <span className={card.air_chip}>
                                                   <Radio size={11} />
                                                   <span>{task.air_date}</span>
                                                </span>
                                             )}

                                             {typeof task.estimated_hours === 'number' && (
                                                <span className={card.hours_chip}>
                                                   <Clock size={11} />
                                                   <span>{task.estimated_hours}h</span>
                                                </span>
                                             )}

                                             {checkProgress.total > 0 && (
                                                <span
                                                   className={card.checklist_chip({
                                                      complete: checkProgress.done === checkProgress.total,
                                                   })}
                                                >
                                                   <CheckSquare size={11} />
                                                   <span>
                                                      {checkProgress.done}/{checkProgress.total}
                                                   </span>
                                                </span>
                                             )}

                                             {task.submitted_at && (
                                                <span className={card.submitted_chip}>
                                                   <Clock size={11} />
                                                   <span>
                                                      {formatSubmittedTimestamp(task.submitted_at, param.locale)}
                                                   </span>
                                                </span>
                                             )}
                                          </div>

                                          <div className={card.footer}>
                                             <div className={card.people_group}>
                                                <span className={card.assignee}>
                                                   <User size={12} />
                                                   <span>{task.assignee?.full_name ?? '—'}</span>
                                                </span>
                                                {task.reviewer && (
                                                   <span className={card.reviewer}>
                                                      <UserCheck size={11} />
                                                      <span>{task.reviewer.full_name}</span>
                                                   </span>
                                                )}
                                             </div>
                                             <div className={card.counters}>
                                                <span className={card.count_item}>
                                                   <Paperclip size={12} />
                                                   <span>{task.attachmentCount}</span>
                                                </span>
                                                <span className={card.count_item}>
                                                   <MessageSquare size={12} />
                                                   <span>{task.commentCount}</span>
                                                </span>
                                             </div>
                                          </div>
                                       </div>
                                    );
                                 })
                              )}
                           </div>
                        </section>
                     );
                  })}
               </div>
            </>
         )}

         <Modal
            id={TASK_TRANSITION_MODAL_ID}
            disabled={param.isPending}
            title={func.translate('transition_modal.title')}
            description={
               state.pendingTransition
                  ? `${state.pendingTransition.task.task_key ? `[${state.pendingTransition.task.task_key}] ` : ''}${state.pendingTransition.task.title}`
                  : undefined
            }
            style={{ width: '46rem' }}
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
                     disabled={param.isPending || !param.canSubmitTransitionModal}
                     className={footer.submit_button({
                        disabled: param.isPending || !param.canSubmitTransitionModal,
                     })}
                     onClick={func.handleConfirmGatedTransition}
                  >
                     {func.translate(`transition_modal.confirm_${param.isPending}`)}
                  </button>
               </>
            )}
         >
            {state.pendingTransition && (
               <div className={transition.body}>
                  <div className={transition.flow_bar}>
                     <span className={transition.col_pill}>
                        <span
                           className={board.color_dot}
                           style={{ backgroundColor: state.pendingTransition.fromColumn.color }}
                        />
                        <span>{func.formatColLabel(state.pendingTransition.fromColumn)}</span>
                     </span>
                     <ArrowRight size={16} />
                     <span className={transition.col_pill}>
                        <span
                           className={board.color_dot}
                           style={{ backgroundColor: state.pendingTransition.toColumn.color }}
                        />
                        <span>{func.formatColLabel(state.pendingTransition.toColumn)}</span>
                     </span>
                  </div>

                  {state.pendingTransition.rule?.popup_prompt_i18n && (
                     <p className={transition.prompt_box}>
                        {getLocalizedLabel(state.pendingTransition.rule.popup_prompt_i18n, param.locale)}
                     </p>
                  )}

                  <div className={transition.checklist}>
                     {state.pendingTransition.requiredFields.map((field) => {
                        const satisfied = func.isTransitionRequirementMet(field);
                        return (
                           <span
                              key={field}
                              className={transition.req_status({ satisfied })}
                           >
                              <CheckCircle2 size={12} />
                              <span>{func.translateRoot(`common.required_fields.${field}`)}</span>
                           </span>
                        );
                     })}
                  </div>

                  {state.pendingTransition.requiredFields.includes('attachment') && (
                     <div className={transition.section}>
                        <span className={transition.label}>
                           {func.translateRoot('common.required_fields.attachment')}
                        </span>
                        {state.isLoadingTransitionAttachments ? (
                           <div className={transition.loading_row}>
                              <Loader2
                                 size={16}
                                 className={transition.spinner}
                              />
                              <span>{func.translate('transition_modal.loading_attachments')}</span>
                           </div>
                        ) : (
                           <TaskAttachmentUploader
                              key={state.pendingTransition.task.id}
                              taskId={state.pendingTransition.task.id}
                              initialAttachments={state.transitionAttachments}
                              currentAccountId={param.currentAccount.account.id}
                              currentRole={param.currentAccount.role}
                              compact
                              onAttachmentsChange={(next) => {
                                 func.setState({ transitionAttachments: next });
                                 func.refreshBoard();
                              }}
                           />
                        )}
                     </div>
                  )}

                  {state.pendingTransition.requiredFields.includes('checklist_complete') && (
                     <div className={transition.section}>
                        <span className={transition.label}>
                           {func.translateRoot('common.required_fields.checklist_complete')}
                        </span>
                        <div className={detail.checklist_box}>
                           {state.transitionChecklist.length > 0 && (
                              <div className={detail.check_list}>
                                 {state.transitionChecklist.map((item) => (
                                    <label
                                       key={item.id}
                                       className={detail.check_row}
                                    >
                                       <input
                                          type="checkbox"
                                          className={detail.checkbox}
                                          checked={item.done}
                                          onChange={() => func.handleToggleTransitionCheck(item.id)}
                                       />
                                       <span className={detail.check_text({ done: item.done })}>
                                          {item.text}
                                       </span>
                                    </label>
                                 ))}
                              </div>
                           )}
                           <div className={detail.check_add_row}>
                              <input
                                 type="text"
                                 value={state.transitionNewCheckItem}
                                 placeholder={func.translate('detail_modal.add_subtask_placeholder')}
                                 className={detail.check_input}
                                 onChange={(event) =>
                                    func.setState({ transitionNewCheckItem: event.target.value })
                                 }
                                 onKeyDown={(event) => {
                                    if (event.key === 'Enter') {
                                       event.preventDefault();
                                       func.handleAddTransitionCheck();
                                    }
                                 }}
                              />
                              <button
                                 type="button"
                                 className={detail.check_add_btn}
                                 onClick={func.handleAddTransitionCheck}
                              >
                                 <Plus size={13} />
                                 <span>{func.translate('detail_modal.add_subtask_btn')}</span>
                              </button>
                           </div>
                        </div>
                     </div>
                  )}

                  {state.pendingTransition.requiredFields.includes('reviewer') && (
                     <div className={transition.section}>
                        <label
                           htmlFor="transition-reviewer-select"
                           className={transition.label}
                        >
                           {func.translateRoot('common.required_fields.reviewer')}
                        </label>
                        <select
                           id="transition-reviewer-select"
                           value={state.transitionReviewerId}
                           className={transition.select_input}
                           onChange={(event) =>
                              func.setState({ transitionReviewerId: event.target.value })
                           }
                        >
                           <option value="">{func.translate('fields.no_reviewer')}</option>
                           {param.roster.map((member) => (
                              <option
                                 key={member.id}
                                 value={member.id}
                              >
                                 {member.full_name} ({member.role_code || member.role})
                              </option>
                           ))}
                        </select>
                     </div>
                  )}

                  {state.pendingTransition.requiredFields.includes('notes') && (
                     <div className={transition.section}>
                        <label
                           htmlFor="transition-notes-input"
                           className={transition.label}
                        >
                           {func.translateRoot('common.required_fields.notes')}
                        </label>
                        <textarea
                           id="transition-notes-input"
                           value={state.transitionNotes}
                           placeholder={func.translate('transition_modal.notes_placeholder')}
                           className={transition.textarea}
                           onChange={(event) => func.setState({ transitionNotes: event.target.value })}
                        />
                     </div>
                  )}

                  {state.pendingTransition.requiredFields.includes('air_date') && (
                     <div className={transition.section}>
                        <label
                           htmlFor="transition-air-date-input"
                           className={transition.label}
                        >
                           {func.translateRoot('common.required_fields.air_date')}
                        </label>
                        <input
                           id="transition-air-date-input"
                           type="date"
                           value={state.transitionAirDate}
                           className={transition.date_input}
                           onChange={(event) => func.setState({ transitionAirDate: event.target.value })}
                        />
                     </div>
                  )}
               </div>
            )}
         </Modal>

         <Modal
            id={TASK_DETAIL_MODAL_ID}
            title={
               detailTask
                  ? `${detailTask.task_key ? `[${detailTask.task_key}] ` : ''}${detailTask.title}`
                  : func.translate('detail_modal.title')
            }
            description={
               detailTaskColumn
                  ? func.translate('detail_modal.column_subtitle', {
                       column: func.formatColLabel(detailTaskColumn),
                    })
                  : undefined
            }
            style={{ width: '60rem' }}
            footer={(close) => (
               <>
                  <button
                     type="button"
                     className={footer.cancel_button}
                     onClick={close}
                  >
                     {func.translateRoot('common.actions.close')}
                  </button>
                  {param.canManageTasks && detailTask && (
                     <>
                        <button
                           type="button"
                           className={detail.danger_btn}
                           onClick={() => func.openDeleteModal(detailTask)}
                        >
                           <Trash2 size={14} />
                           <span>{func.translateRoot('common.actions.delete')}</span>
                        </button>
                        <button
                           type="button"
                           className={footer.submit_button()}
                           onClick={() => func.openEditModal(detailTask)}
                        >
                           <Pencil size={14} />
                           <span>{func.translateRoot('common.actions.edit')}</span>
                        </button>
                     </>
                  )}
               </>
            )}
         >
            {detailTask && (
               <div className={detail.layout}>
                  <div className={detail.main_col}>
                     {detailTask.description && (
                        <div className={transition.section}>
                           <span className={detail.label}>{func.translate('detail_modal.description')}</span>
                           <div className={detail.desc_box}>{detailTask.description}</div>
                        </div>
                     )}

                     <div className={transition.section}>
                        <div className={detail.section_header}>
                           <span className={detail.label}>
                              {func.translate('detail_modal.checklist_title')} (
                              {detailChecklistProgress.done}/{detailChecklistProgress.total})
                           </span>
                           {state.isSavingChecklist && (
                              <Loader2
                                 size={13}
                                 className={transition.spinner}
                              />
                           )}
                        </div>
                        <div className={detail.checklist_box}>
                           {detailChecklist.length > 0 && (
                              <div className={detail.check_list}>
                                 {detailChecklist.map((item) => (
                                    <div
                                       key={item.id}
                                       className={detail.check_row}
                                    >
                                       <input
                                          type="checkbox"
                                          className={detail.checkbox}
                                          checked={item.done}
                                          onChange={() => func.handleToggleDetailCheckItem(item.id)}
                                       />
                                       <span className={detail.check_text({ done: item.done })}>
                                          {item.text}
                                       </span>
                                       <button
                                          type="button"
                                          aria-label={func.translateRoot('common.actions.delete')}
                                          className={detail.check_remove_btn}
                                          onClick={() => func.handleRemoveDetailCheckItem(item.id)}
                                       >
                                          <X size={13} />
                                       </button>
                                    </div>
                                 ))}
                              </div>
                           )}

                           <div className={detail.check_add_row}>
                              <input
                                 type="text"
                                 value={state.detailNewCheckItem}
                                 placeholder={func.translate('detail_modal.add_subtask_placeholder')}
                                 className={detail.check_input}
                                 onChange={(event) =>
                                    func.setState({ detailNewCheckItem: event.target.value })
                                 }
                                 onKeyDown={(event) => {
                                    if (event.key === 'Enter') {
                                       event.preventDefault();
                                       func.handleAddDetailCheckItem();
                                    }
                                 }}
                              />
                              <button
                                 type="button"
                                 className={detail.check_add_btn}
                                 onClick={func.handleAddDetailCheckItem}
                              >
                                 <Plus size={13} />
                                 <span>{func.translate('detail_modal.add_subtask_btn')}</span>
                              </button>
                           </div>
                        </div>
                     </div>

                     <div className={transition.section}>
                        <span className={detail.label}>{func.translate('detail_modal.deliverables')}</span>
                        {state.isLoadingDetailAttachments ? (
                           <div className={transition.loading_row}>
                              <Loader2
                                 size={16}
                                 className={transition.spinner}
                              />
                              <span>{func.translate('transition_modal.loading_attachments')}</span>
                           </div>
                        ) : (
                           <TaskAttachmentUploader
                              key={detailTask.id}
                              taskId={detailTask.id}
                              initialAttachments={state.detailAttachments}
                              currentAccountId={param.currentAccount.account.id}
                              currentRole={param.currentAccount.role}
                              onAttachmentsChange={(next) => {
                                 func.setState({ detailAttachments: next });
                                 func.refreshBoard();
                              }}
                           />
                        )}
                     </div>

                     <div className={transition.section}>
                        <span className={detail.label}>
                           {func.translate('detail_modal.comments_title')} ({state.detailComments.length})
                        </span>
                        <div className={detail.comments_box}>
                           {state.isLoadingDetailComments ? (
                              <div className={transition.loading_row}>
                                 <Loader2
                                    size={15}
                                    className={transition.spinner}
                                 />
                                 <span>{func.translate('detail_modal.loading_comments')}</span>
                              </div>
                           ) : state.detailComments.length === 0 ? (
                              <span className={detail.comment_empty}>
                                 {func.translate('detail_modal.no_comments')}
                              </span>
                           ) : (
                              <div className={detail.comments_list}>
                                 {state.detailComments.map((comment) => (
                                    <div
                                       key={comment.id}
                                       className={detail.comment_item}
                                    >
                                       <div className={detail.comment_head}>
                                          <div className={detail.comment_meta}>
                                             <span className={detail.comment_author}>
                                                {comment.author?.full_name ?? '—'}
                                             </span>
                                             {comment.is_transition_note && (
                                                <span className={detail.comment_transition_tag}>
                                                   {func.translate('detail_modal.transition_note_badge')}
                                                </span>
                                             )}
                                             <span>
                                                {formatSubmittedTimestamp(comment.created_at, param.locale)}
                                             </span>
                                          </div>
                                          {func.canDeleteComment(comment) && (
                                             <button
                                                type="button"
                                                disabled={state.deletingCommentId === comment.id}
                                                aria-label={func.translateRoot('common.actions.delete')}
                                                className={detail.check_remove_btn}
                                                onClick={() => func.handleDeleteComment(comment.id)}
                                             >
                                                <Trash2 size={12} />
                                             </button>
                                          )}
                                       </div>
                                       <p className={detail.comment_body}>{comment.body}</p>
                                    </div>
                                 ))}
                              </div>
                           )}

                           <div className={detail.comment_form}>
                              <textarea
                                 value={state.detailNewComment}
                                 placeholder={func.translate('detail_modal.comment_placeholder')}
                                 className={detail.comment_textarea}
                                 onChange={(event) =>
                                    func.setState({ detailNewComment: event.target.value })
                                 }
                              />
                              <div className={detail.comment_actions}>
                                 <button
                                    type="button"
                                    disabled={state.isPostingComment || !state.detailNewComment.trim()}
                                    className={detail.comment_submit}
                                    onClick={func.handlePostComment}
                                 >
                                    <Send size={12} />
                                    <span>
                                       {func.translate(
                                          `detail_modal.post_comment_${state.isPostingComment}`,
                                       )}
                                    </span>
                                 </button>
                              </div>
                           </div>
                        </div>
                     </div>
                  </div>

                  <aside className={detail.side_col}>
                     <div className={detail.top_pills}>
                        {detailTask.task_key && (
                           <span className={card.key_badge}>{detailTask.task_key}</span>
                        )}
                        {detailTaskColumn && (
                           <span className={transition.col_pill}>
                              <span
                                 className={board.color_dot}
                                 style={{ backgroundColor: detailTaskColumn.color }}
                              />
                              <span>{func.formatColLabel(detailTaskColumn)}</span>
                           </span>
                        )}
                        <span className={card.priority_badge({ priority: detailTask.priority })}>
                           <Flag size={10} />
                           <span>{func.translateRoot(`common.task_priority.${detailTask.priority}`)}</span>
                        </span>
                        <span className={card.type_badge({ taskType: detailTask.task_type })}>
                           {func.translateRoot(`common.task_type.${detailTask.task_type}`)}
                        </span>
                     </div>

                     <div className={detail.field}>
                        <span className={detail.label}>{func.translate('detail_modal.assignee')}</span>
                        <span className={detail.value}>{detailTask.assignee?.full_name ?? '—'}</span>
                     </div>

                     <div className={detail.field}>
                        <span className={detail.label}>{func.translate('fields.reviewer')}</span>
                        <span className={detail.value}>
                           {detailTask.reviewer?.full_name ?? func.translate('fields.no_reviewer')}
                        </span>
                     </div>

                     <div className={detail.field}>
                        <span className={detail.label}>{func.translate('detail_modal.schedule')}</span>
                        <span className={detail.value}>
                           {detailTask.start_date} → {detailTask.deadline}
                        </span>
                     </div>

                     <div className={detail.field}>
                        <span className={detail.label}>{func.translate('detail_modal.air_date')}</span>
                        <span className={detail.value}>{detailTask.air_date ?? '—'}</span>
                     </div>

                     {typeof detailTask.estimated_hours === 'number' && (
                        <div className={detail.field}>
                           <span className={detail.label}>{func.translate('fields.estimated_hours')}</span>
                           <span className={detail.value}>{detailTask.estimated_hours}h</span>
                        </div>
                     )}

                     <div className={detail.field}>
                        <span className={detail.label}>{func.translate('detail_modal.team')}</span>
                        <span className={detail.value}>{param.selectedTeam?.name ?? '—'}</span>
                     </div>

                     {isLeaderView && detailTask.stickyNote && (
                        <div className={detail.field}>
                           <span className={detail.label}>
                              {func.translate('save_modal.fields.sticky_note')}
                           </span>
                           <span className={card.note_badge}>
                              <StickyNote size={11} />
                              <span>{detailTask.stickyNote.title}</span>
                           </span>
                        </div>
                     )}

                     {(detailTask.labels ?? []).length > 0 && (
                        <div className={detail.field}>
                           <span className={detail.label}>{func.translate('fields.labels')}</span>
                           <div className={card.labels_row}>
                              {detailTask.labels.map((label) => (
                                 <span
                                    key={label}
                                    className={card.label_pill}
                                 >
                                    #{label}
                                 </span>
                              ))}
                           </div>
                        </div>
                     )}

                     {detailTask.submitted_at && (
                        <div className={detail.field}>
                           <span className={detail.label}>
                              {func.translate('detail_modal.submitted_label')}
                           </span>
                           <span className={card.submitted_chip}>
                              <Clock size={11} />
                              <span>
                                 {formatSubmittedTimestamp(detailTask.submitted_at, param.locale)}
                              </span>
                           </span>
                        </div>
                     )}

                     <div className={detail.notes_section}>
                        <div className={detail.section_header}>
                           <span className={detail.label}>{func.translate('detail_modal.notes')}</span>
                           <button
                              type="button"
                              disabled={state.isSavingDetailNotes}
                              className={detail.save_notes_btn}
                              onClick={func.handleSaveDetailNotes}
                           >
                              {func.translate(`detail_modal.save_notes_${state.isSavingDetailNotes}`)}
                           </button>
                        </div>
                        <textarea
                           value={state.detailNotesDraft}
                           placeholder={func.translate('transition_modal.notes_placeholder')}
                           className={transition.textarea}
                           onChange={(event) => func.setState({ detailNotesDraft: event.target.value })}
                        />
                     </div>
                  </aside>
               </div>
            )}
         </Modal>

         {param.canManageTasks && (
            <>
               <Modal
                  id={TASK_SAVE_MODAL_ID}
                  disabled={param.isPending}
                  title={
                     state.editingTask
                        ? func.translate('save_modal.edit_title')
                        : func.translate('save_modal.create_title')
                  }
                  description={func.translate('save_modal.description')}
                  style={{ width: '48rem' }}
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
                           form="kanban-task-save-form"
                           disabled={param.isPending}
                           className={footer.submit_button({ disabled: param.isPending })}
                        >
                           {state.editingTask
                              ? func.translateRoot(`common.actions.saving_${param.isPending}`)
                              : func.translateRoot(`common.actions.creating_${param.isPending}`)}
                        </button>
                     </>
                  )}
               >
                  <form
                     id="kanban-task-save-form"
                     className={modalForm}
                     onSubmit={func.handleSaveTask}
                  >
                     <div className={grid}>
                        <FormField
                           id="kanban-task-sticky-note"
                           className={full_span}
                           Icon={StickyNote}
                           label={func.translate('save_modal.fields.sticky_note')}
                           required={!param.isSuperAdmin}
                        >
                           <select
                              id="kanban-task-sticky-note"
                              className={formStyle.select}
                              {...func.register('stickyNoteId')}
                           >
                              {param.isSuperAdmin ? (
                                 <option value="">{func.translate('save_modal.fields.standalone_option')}</option>
                              ) : (
                                 <option value="">{func.translate('save_modal.fields.select_note')}</option>
                              )}
                              {param.stickyNotes.map((note) => (
                                 <option
                                    key={note.id}
                                    value={note.id}
                                 >
                                    {note.title}
                                 </option>
                              ))}
                           </select>
                        </FormField>

                        <FormField
                           id="kanban-task-title"
                           className={full_span}
                           Icon={Kanban}
                           label={func.translate('save_modal.fields.title')}
                           required
                           error={func.fieldError(param.errors.title?.message)}
                        >
                           <input
                              id="kanban-task-title"
                              type="text"
                              className={formStyle.input}
                              {...func.register('title')}
                           />
                        </FormField>

                        <FormField
                           id="kanban-task-assignee"
                           Icon={User}
                           label={func.translate('save_modal.fields.assignee')}
                           required
                           error={func.fieldError(param.errors.assigneeId?.message)}
                        >
                           <select
                              id="kanban-task-assignee"
                              className={formStyle.select}
                              {...func.register('assigneeId')}
                           >
                              <option value="">{func.translate('save_modal.fields.select_assignee')}</option>
                              {param.roster.map((member) => (
                                 <option
                                    key={member.id}
                                    value={member.id}
                                 >
                                    {member.full_name} ({member.role_code || member.role})
                                 </option>
                              ))}
                           </select>
                        </FormField>

                        <FormField
                           id="kanban-task-reviewer"
                           Icon={UserCheck}
                           label={func.translate('fields.reviewer')}
                        >
                           <select
                              id="kanban-task-reviewer"
                              className={formStyle.select}
                              {...func.register('reviewerId')}
                           >
                              <option value="">{func.translate('fields.no_reviewer')}</option>
                              {param.roster.map((member) => (
                                 <option
                                    key={member.id}
                                    value={member.id}
                                 >
                                    {member.full_name} ({member.role_code || member.role})
                                 </option>
                              ))}
                           </select>
                        </FormField>

                        <FormField
                           id="kanban-task-priority"
                           Icon={Flag}
                           label={func.translate('fields.priority')}
                        >
                           <select
                              id="kanban-task-priority"
                              className={formStyle.select}
                              {...func.register('priority')}
                           >
                              {param.priorities.map((priority) => (
                                 <option
                                    key={priority}
                                    value={priority}
                                 >
                                    {func.translateRoot(`common.task_priority.${priority}`)}
                                 </option>
                              ))}
                           </select>
                        </FormField>

                        <FormField
                           id="kanban-task-type"
                           Icon={Layers}
                           label={func.translate('fields.task_type')}
                        >
                           <select
                              id="kanban-task-type"
                              className={formStyle.select}
                              {...func.register('taskType')}
                           >
                              {param.taskTypes.map((taskType) => (
                                 <option
                                    key={taskType}
                                    value={taskType}
                                 >
                                    {func.translateRoot(`common.task_type.${taskType}`)}
                                 </option>
                              ))}
                           </select>
                        </FormField>

                        <FormField
                           id="kanban-task-start"
                           Icon={Calendar}
                           label={func.translate('save_modal.fields.start_date')}
                           required
                           error={func.fieldError(param.errors.startDate?.message)}
                        >
                           <input
                              id="kanban-task-start"
                              type="date"
                              className={formStyle.input}
                              {...func.register('startDate')}
                           />
                        </FormField>

                        <FormField
                           id="kanban-task-deadline"
                           Icon={Calendar}
                           label={func.translate('save_modal.fields.deadline')}
                           required
                           error={func.fieldError(param.errors.deadline?.message)}
                        >
                           <input
                              id="kanban-task-deadline"
                              type="date"
                              className={formStyle.input}
                              {...func.register('deadline')}
                           />
                        </FormField>

                        <FormField
                           id="kanban-task-air"
                           Icon={Radio}
                           label={func.translate('save_modal.fields.air_date')}
                           error={func.fieldError(param.errors.airDate?.message)}
                        >
                           <input
                              id="kanban-task-air"
                              type="date"
                              className={formStyle.input}
                              {...func.register('airDate')}
                           />
                        </FormField>

                        <FormField
                           id="kanban-task-hours"
                           Icon={Clock}
                           label={func.translate('fields.estimated_hours')}
                        >
                           <input
                              id="kanban-task-hours"
                              type="number"
                              step="0.5"
                              min="0"
                              placeholder="e.g. 4"
                              className={formStyle.input}
                              {...func.register('estimatedHours')}
                           />
                        </FormField>

                        <FormField
                           id="kanban-task-labels"
                           className={full_span}
                           Icon={Tag}
                           label={func.translate('fields.labels')}
                           hint={func.translate('fields.labels_hint')}
                        >
                           <input
                              id="kanban-task-labels"
                              type="text"
                              placeholder={func.translate('fields.labels_placeholder')}
                              className={formStyle.input}
                              {...func.register('labelsText')}
                           />
                        </FormField>

                        <FormField
                           id="kanban-task-desc"
                           className={full_span}
                           multiline
                           Icon={FileText}
                           label={func.translate('save_modal.fields.description')}
                        >
                           <textarea
                              id="kanban-task-desc"
                              rows={3}
                              className={formStyle.textarea}
                              {...func.register('description')}
                           />
                        </FormField>

                        <FormField
                           id="kanban-task-notes"
                           className={full_span}
                           multiline
                           Icon={FileText}
                           label={func.translate('save_modal.fields.notes')}
                        >
                           <textarea
                              id="kanban-task-notes"
                              rows={2}
                              className={formStyle.textarea}
                              {...func.register('notes')}
                           />
                        </FormField>
                     </div>
                  </form>
               </Modal>

               <ConfirmModal
                  id={TASK_DELETE_MODAL_ID}
                  title={func.translate('delete_modal.title')}
                  description={func.translate('delete_modal.description')}
                  message={func.translate('delete_modal.message', {
                     title: state.deletingTask?.title ?? '',
                  })}
                  cancelLabel={func.translateRoot('common.actions.cancel')}
                  confirmLabel={func.translateRoot('common.actions.deleting_false')}
                  loadingLabel={func.translateRoot('common.actions.deleting_true')}
                  isLoading={param.isPending}
                  onConfirm={func.handleConfirmDelete}
               />
            </>
         )}
      </div>
   );
};
