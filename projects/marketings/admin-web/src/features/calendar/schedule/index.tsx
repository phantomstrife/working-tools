'use client';

import Link from 'next/link';
import {
   AlertCircle,
   Calendar,
   CalendarDays,
   CheckCircle2,
   ChevronLeft,
   ChevronRight,
   Clock,
   Flag,
   Kanban,
   List,
   Loader2,
   Radio,
   StickyNote,
   Tag,
   User,
   UserCheck,
} from 'lucide-react';

import { LiveBadge } from '@admin-web/components/live-badge';
import { Modal } from '@admin-web/components/modal';
import { modalFormStyle } from '@admin-web/components/modal/form-style';
import { TaskAttachmentUploader } from '@admin-web/components/task-attachment-uploader';
import { ROUTE } from '@admin-web/routes/constants';

import {
   CALENDAR_DAY_MODAL_ID,
   CALENDAR_TASK_MODAL_ID,
   formatDayHeading,
   formatSubmittedTime,
   isTaskOverdue,
   MAX_VISIBLE_DAY_ITEMS,
} from './constants';
import { useLogic } from './use-logic';
import { useStyle } from './use-style';

import type * as Types from './type';

export const ProductionCalendar: AdminWeb.Component<Types.Properties> = (properties) => {
   const { state, param, func } = useLogic(properties);
   const { root, header, stats, toolbar, empty, grid, agenda, modal } = useStyle;
   const { footer } = modalFormStyle;

   const isLeaderView = param.mode === 'leader';
   const kanbanHref = param.selectedTeam
      ? `${isLeaderView ? ROUTE.LEADER.KANBAN : ROUTE.MEMBER.KANBAN}?teamId=${param.selectedTeam.id}`
      : isLeaderView
        ? ROUTE.LEADER.KANBAN
        : ROUTE.MEMBER.KANBAN;

   return (
      <div className={root.wrapper}>
         <div className={header.row}>
            <div className={header.text}>
               <div className={header.title_row}>
                  <h1 className={header.title}>
                     {func.translate(isLeaderView ? 'leader_title' : 'member_title')}
                  </h1>
                  {param.selectedTeam && <LiveBadge status={param.realtimeStatus} />}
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

               <div className={header.layout_group}>
                  <button
                     type="button"
                     className={header.layout_btn({ active: state.layout === 'month' })}
                     onClick={() => func.setState('month', 'layout')}
                  >
                     <CalendarDays size={14} />
                     <span>{func.translate('views.month')}</span>
                  </button>
                  <button
                     type="button"
                     className={header.layout_btn({ active: state.layout === 'agenda' })}
                     onClick={() => func.setState('agenda', 'layout')}
                  >
                     <List size={14} />
                     <span>{func.translate('views.agenda')}</span>
                  </button>
               </div>

               <Link
                  href={kanbanHref}
                  className={header.kanban_link}
               >
                  <Kanban size={14} />
                  <span>{func.translate('open_kanban')}</span>
               </Link>
            </div>
         </div>

         {!param.selectedTeam ? (
            <div className={empty.card}>
               <h2 className={empty.title}>{func.translate('empty.no_teams_title')}</h2>
               <p className={empty.subtitle}>{func.translate('empty.no_teams_desc')}</p>
            </div>
         ) : (
            <>
               <div className={stats.grid}>
                  <div className={stats.card}>
                     <div className={stats.content}>
                        <span className={stats.label}>{func.translate('stats.tasks')}</span>
                        <span className={stats.value}>{param.summaryStats.totalTasks}</span>
                        <span className={stats.subtext}>{func.translate('stats.tasks_sub')}</span>
                     </div>
                     <div className={stats.icon_box}>
                        <Calendar size={18} />
                     </div>
                  </div>

                  <div className={stats.card}>
                     <div className={stats.content}>
                        <span className={stats.label}>{func.translate('stats.deadlines')}</span>
                        <span className={stats.value}>{param.summaryStats.deadlinesCount}</span>
                        <span className={stats.subtext}>
                           {func.translate('stats.overdue_sub', { count: param.summaryStats.overdueCount })}
                        </span>
                     </div>
                     <div className={stats.icon_box}>
                        <Flag size={18} />
                     </div>
                  </div>

                  <div className={stats.card}>
                     <div className={stats.content}>
                        <span className={stats.label}>{func.translate('stats.air_dates')}</span>
                        <span className={stats.value}>{param.summaryStats.airDatesCount}</span>
                        <span className={stats.subtext}>{func.translate('stats.air_dates_sub')}</span>
                     </div>
                     <div className={stats.icon_box}>
                        <Radio size={18} />
                     </div>
                  </div>

                  <div className={stats.card}>
                     <div className={stats.content}>
                        <span className={stats.label}>{func.translate('stats.completed')}</span>
                        <span className={stats.value}>{param.summaryStats.completedCount}</span>
                        <span className={stats.subtext}>{func.translate('stats.completed_sub')}</span>
                     </div>
                     <div className={stats.icon_box}>
                        <CheckCircle2 size={18} />
                     </div>
                  </div>
               </div>

               <section className={toolbar.card}>
                  <div className={toolbar.top_row}>
                     <div className={toolbar.nav_group}>
                        <button
                           type="button"
                           aria-label={func.translate('nav.prev_month')}
                           className={toolbar.nav_btn}
                           onClick={() => func.handleNavigateMonth(-1)}
                        >
                           <ChevronLeft size={16} />
                        </button>
                        <button
                           type="button"
                           className={toolbar.nav_btn}
                           onClick={func.handleGoToday}
                        >
                           {func.translate('nav.today')}
                        </button>
                        <button
                           type="button"
                           aria-label={func.translate('nav.next_month')}
                           className={toolbar.nav_btn}
                           onClick={() => func.handleNavigateMonth(1)}
                        >
                           <ChevronRight size={16} />
                        </button>
                        <h2 className={toolbar.month_title}>{param.monthHeading}</h2>
                     </div>

                     <div className={toolbar.layers_group}>
                        <button
                           type="button"
                           className={toolbar.layer_toggle({ kind: 'span', active: state.showSpans })}
                           onClick={() => func.setState({ showSpans: !state.showSpans })}
                        >
                           <Calendar size={12} />
                           <span>{func.translate('legend.production_span')}</span>
                        </button>

                        <button
                           type="button"
                           className={toolbar.layer_toggle({ kind: 'air', active: state.showAirDates })}
                           onClick={() => func.setState({ showAirDates: !state.showAirDates })}
                        >
                           <Radio size={12} />
                           <span>{func.translate('legend.air_date')}</span>
                        </button>

                        <span className={toolbar.overdue_legend}>
                           <AlertCircle size={12} />
                           <span>{func.translate('legend.overdue')}</span>
                        </span>
                     </div>
                  </div>

                  <div className={toolbar.filters_row}>
                     <input
                        type="search"
                        value={state.search}
                        placeholder={func.translate('search_placeholder')}
                        className={toolbar.search_input}
                        onChange={(event) => func.setState(event.target.value, 'search')}
                     />

                     {param.columns.length > 0 && (
                        <select
                           value={state.columnFilter}
                           className={toolbar.filter_select}
                           onChange={(event) => func.setState(event.target.value, 'columnFilter')}
                        >
                           <option value="">{func.translate('filters.all_columns')}</option>
                           {param.columns.map((col) => (
                              <option
                                 key={col.id}
                                 value={col.id}
                              >
                                 {func.formatColumnLabel(col)}
                              </option>
                           ))}
                        </select>
                     )}

                     {isLeaderView && param.roster.length > 0 && (
                        <select
                           value={state.assigneeFilter}
                           className={toolbar.filter_select}
                           onChange={(event) => func.setState(event.target.value, 'assigneeFilter')}
                        >
                           <option value="">{func.translate('filters.all_assignees')}</option>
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

                     {isLeaderView && param.brands.length > 0 && (
                        <select
                           value={state.brandFilter}
                           className={toolbar.filter_select}
                           onChange={(event) => func.setState(event.target.value, 'brandFilter')}
                        >
                           <option value="">{func.translate('filters.all_brands')}</option>
                           {param.brands.map((brand) => (
                              <option
                                 key={brand}
                                 value={brand}
                              >
                                 {brand}
                              </option>
                           ))}
                        </select>
                     )}
                  </div>
               </section>

               {state.layout === 'month' ? (
                  <div className={grid.card}>
                     <div className={grid.inner}>
                        <div className={grid.head_row}>
                           <div className={grid.week_head}>{func.translate('grid.iso_week')}</div>
                           {param.weekdayKeys.map((dayKey) => (
                              <div
                                 key={dayKey}
                                 className={grid.day_head}
                              >
                                 {func.translate(`weekdays.${dayKey}`)}
                              </div>
                           ))}
                        </div>

                        {param.weeks.map((week) => (
                           <div
                              key={week.key}
                              className={grid.week_row}
                           >
                              <div className={grid.week_num_cell}>
                                 W{String(week.weekNumber).padStart(2, '0')}
                              </div>

                              {week.days.map((day) => {
                                 const daySched = param.scheduleByDate.get(day.isoDate) ?? {
                                    spans: [],
                                    airDates: [],
                                 };

                                 const totalItems = daySched.airDates.length + daySched.spans.length;
                                 const visibleAir = daySched.airDates.slice(0, MAX_VISIBLE_DAY_ITEMS);
                                 const remainingSlots = Math.max(0, MAX_VISIBLE_DAY_ITEMS - visibleAir.length);
                                 const visibleSpans = daySched.spans.slice(0, remainingSlots);
                                 const hiddenCount = Math.max(
                                    0,
                                    totalItems - (visibleAir.length + visibleSpans.length),
                                 );

                                 return (
                                    <div
                                       key={day.isoDate}
                                       className={grid.day_cell({
                                          inMonth: day.isCurrentMonth,
                                          today: day.isToday,
                                       })}
                                    >
                                       <div className={grid.day_top}>
                                          <span
                                             className={grid.day_number({
                                                today: day.isToday,
                                                inMonth: day.isCurrentMonth,
                                             })}
                                          >
                                             {day.dayNumber}
                                          </span>

                                          {daySched.airDates.length > 0 && (
                                             <span className={grid.air_dot_count}>
                                                <Radio size={10} />
                                                <span>{daySched.airDates.length}</span>
                                             </span>
                                          )}
                                       </div>

                                       <div className={grid.events_list}>
                                          {visibleAir.map((task) => (
                                             <button
                                                key={`air-${task.id}`}
                                                type="button"
                                                title={`${func.translate('legend.air_date')}: ${task.title}`}
                                                className={grid.air_pill}
                                                onClick={() => func.openTaskModal(task)}
                                             >
                                                <Radio size={11} />
                                                <span className={grid.span_title}>{task.title}</span>
                                             </button>
                                          ))}

                                          {visibleSpans.map((entry) => (
                                             <button
                                                key={`span-${entry.task.id}`}
                                                type="button"
                                                title={`${entry.task.title} (${entry.task.start_date} → ${entry.task.deadline})`}
                                                className={grid.span_pill({
                                                   edge: entry.edge,
                                                   overdue: entry.isOverdue,
                                                })}
                                                onClick={() => func.openTaskModal(entry.task)}
                                             >
                                                <span
                                                   className={grid.color_dot}
                                                   style={{
                                                      backgroundColor: entry.task.column?.color ?? '#64748b',
                                                   }}
                                                />
                                                <span className={grid.span_title}>
                                                   {entry.edge === 'end' ? '⚑ ' : ''}
                                                   {entry.task.title}
                                                </span>
                                             </button>
                                          ))}

                                          {hiddenCount > 0 && (
                                             <button
                                                type="button"
                                                className={grid.more_btn}
                                                onClick={() => func.openDayModal(day.isoDate)}
                                             >
                                                {func.translate('grid.more', { count: hiddenCount })}
                                             </button>
                                          )}
                                       </div>
                                    </div>
                                 );
                              })}
                           </div>
                        ))}
                     </div>
                  </div>
               ) : param.agendaDays.length === 0 ? (
                  <div className={agenda.empty}>{func.translate('empty.no_events_in_month')}</div>
               ) : (
                  <div className={agenda.list}>
                     {param.agendaDays.map((group) => (
                        <section
                           key={group.isoDate}
                           className={agenda.day_card}
                        >
                           <div className={agenda.day_header}>
                              <h3 className={agenda.day_title}>
                                 {formatDayHeading(group.isoDate, param.locale)}
                              </h3>
                              {group.isToday && (
                                 <span className={agenda.today_tag}>{func.translate('nav.today')}</span>
                              )}
                           </div>

                           <div className={agenda.entries}>
                              {group.entries.map((entry) => (
                                 <button
                                    key={entry.key}
                                    type="button"
                                    className={agenda.entry_btn}
                                    onClick={() => func.openTaskModal(entry.task)}
                                 >
                                    <div className={agenda.entry_left}>
                                       <span
                                          className={agenda.milestone_badge({
                                             kind: entry.kind,
                                             overdue: entry.isOverdue,
                                          })}
                                       >
                                          {entry.kind === 'air_date' ? (
                                             <Radio size={11} />
                                          ) : entry.kind === 'deadline' ? (
                                             <Flag size={11} />
                                          ) : (
                                             <Calendar size={11} />
                                          )}
                                          <span>{func.translate(`milestones.${entry.kind}`)}</span>
                                       </span>
                                       <span className={agenda.entry_title}>{entry.task.title}</span>
                                    </div>

                                    <div className={agenda.entry_right}>
                                       {entry.task.column && (
                                          <span className={agenda.col_pill}>
                                             <span
                                                className={grid.color_dot}
                                                style={{ backgroundColor: entry.task.column.color }}
                                             />
                                             <span>{func.formatColumnLabel(entry.task.column)}</span>
                                          </span>
                                       )}
                                       <span>{entry.task.assignee?.full_name ?? '—'}</span>
                                    </div>
                                 </button>
                              ))}
                           </div>
                        </section>
                     ))}
                  </div>
               )}
            </>
         )}

         <Modal
            id={CALENDAR_DAY_MODAL_ID}
            title={
               state.selectedDayIso
                  ? formatDayHeading(state.selectedDayIso, param.locale)
                  : func.translate('day_modal.title')
            }
            description={func.translate('day_modal.description')}
            style={{ width: '36rem' }}
            footer={(close) => (
               <button
                  type="button"
                  className={footer.cancel_button}
                  onClick={close}
               >
                  {func.translateRoot('common.actions.close')}
               </button>
            )}
         >
            <div className={modal.body}>
               {param.selectedDaySchedule.airDates.length > 0 && (
                  <div className={modal.section}>
                     <span className={modal.section_label}>{func.translate('legend.air_date')}</span>
                     <div className={modal.day_section_list}>
                        {param.selectedDaySchedule.airDates.map((task) => (
                           <button
                              key={`day-air-${task.id}`}
                              type="button"
                              className={grid.air_pill}
                              onClick={() => func.openTaskModal(task)}
                           >
                              <Radio size={12} />
                              <span className={grid.span_title}>{task.title}</span>
                           </button>
                        ))}
                     </div>
                  </div>
               )}

               {param.selectedDaySchedule.spans.length > 0 && (
                  <div className={modal.section}>
                     <span className={modal.section_label}>{func.translate('legend.production_span')}</span>
                     <div className={modal.day_section_list}>
                        {param.selectedDaySchedule.spans.map((entry) => (
                           <button
                              key={`day-span-${entry.task.id}`}
                              type="button"
                              className={grid.span_pill({
                                 edge: 'single',
                                 overdue: entry.isOverdue,
                              })}
                              onClick={() => func.openTaskModal(entry.task)}
                           >
                              <span
                                 className={grid.color_dot}
                                 style={{ backgroundColor: entry.task.column?.color ?? '#64748b' }}
                              />
                              <span className={grid.span_title}>
                                 {entry.task.title} ({entry.task.start_date} → {entry.task.deadline})
                              </span>
                           </button>
                        ))}
                     </div>
                  </div>
               )}
            </div>
         </Modal>

         <Modal
            id={CALENDAR_TASK_MODAL_ID}
            title={
               state.selectedTask
                  ? `${state.selectedTask.task_key ? `[${state.selectedTask.task_key}] ` : ''}${state.selectedTask.title}`
                  : func.translate('task_modal.title')
            }
            description={
               state.selectedTask?.column
                  ? func.formatColumnLabel(state.selectedTask.column)
                  : undefined
            }
            style={{ width: '46rem' }}
            footer={(close) => (
               <>
                  <button
                     type="button"
                     className={footer.cancel_button}
                     onClick={close}
                  >
                     {func.translateRoot('common.actions.close')}
                  </button>
                  <Link
                     href={kanbanHref}
                     className={footer.submit_button()}
                     onClick={close}
                  >
                     {func.translate('open_kanban')}
                  </Link>
               </>
            )}
         >
            {state.selectedTask && (
               <div className={modal.body}>
                  <div className={modal.meta_row}>
                     {state.selectedTask.column && (
                        <span className={agenda.col_pill}>
                           <span
                              className={grid.color_dot}
                              style={{ backgroundColor: state.selectedTask.column.color }}
                           />
                           <span>{func.formatColumnLabel(state.selectedTask.column)}</span>
                        </span>
                     )}
                     <span className={agenda.col_pill}>
                        <Flag size={12} />
                        <span>{func.translateRoot(`common.task_priority.${state.selectedTask.priority}`)}</span>
                     </span>
                     <span className={agenda.col_pill}>
                        <User size={12} />
                        <span>{state.selectedTask.assignee?.full_name ?? '—'}</span>
                     </span>
                     {state.selectedTask.reviewer && (
                        <span className={agenda.col_pill}>
                           <UserCheck size={12} />
                           <span>{state.selectedTask.reviewer.full_name}</span>
                        </span>
                     )}
                     {isLeaderView && state.selectedTask.brandName && (
                        <span className={agenda.col_pill}>
                           <Tag size={12} />
                           <span>{state.selectedTask.brandName}</span>
                        </span>
                     )}
                     {isLeaderView && state.selectedTask.stickyNoteTitle && (
                        <span className={agenda.col_pill}>
                           <StickyNote size={12} />
                           <span>{state.selectedTask.stickyNoteTitle}</span>
                        </span>
                     )}
                     {state.selectedTask.submitted_at && (
                        <span className={agenda.col_pill}>
                           <Clock size={12} />
                           <span>
                              {func.translate('task_modal.submitted', {
                                 time: formatSubmittedTime(state.selectedTask.submitted_at, param.locale),
                              })}
                           </span>
                        </span>
                     )}
                  </div>

                  <div className={modal.dates_grid}>
                     <div className={modal.date_card}>
                        <span className={modal.date_label}>{func.translate('milestones.start')}</span>
                        <span className={modal.date_val}>{state.selectedTask.start_date}</span>
                     </div>

                     <div className={modal.date_card}>
                        <span className={modal.date_label}>{func.translate('milestones.deadline')}</span>
                        <span className={modal.date_val}>
                           {state.selectedTask.deadline}
                           {isTaskOverdue(state.selectedTask, param.todayIso)
                              ? ` · ${func.translate('legend.overdue')}`
                              : ''}
                        </span>
                     </div>

                     <div className={modal.air_card}>
                        <span className={modal.date_label}>{func.translate('milestones.air_date')}</span>
                        <span className={modal.date_val}>
                           {state.selectedTask.air_date ?? func.translate('task_modal.not_scheduled')}
                        </span>
                        <div className={modal.air_edit_row}>
                           <input
                              type="date"
                              aria-label={func.translate('milestones.air_date')}
                              value={state.airDateDraft}
                              className={modal.date_input}
                              onChange={(event) => func.setState({ airDateDraft: event.target.value })}
                           />
                           <button
                              type="button"
                              disabled={state.isSavingAirDate}
                              className={modal.save_btn}
                              onClick={func.handleSaveAirDate}
                           >
                              {func.translate(`task_modal.save_air_${state.isSavingAirDate}`)}
                           </button>
                        </div>
                     </div>
                  </div>

                  {state.selectedTask.description && (
                     <div className={modal.section}>
                        <span className={modal.section_label}>{func.translate('task_modal.description')}</span>
                        <div className={modal.desc_box}>{state.selectedTask.description}</div>
                     </div>
                  )}

                  <div className={modal.section}>
                     <span className={modal.section_label}>{func.translate('task_modal.deliverables')}</span>
                     {state.isLoadingAttachments ? (
                        <div className={modal.loading_row}>
                           <Loader2
                              size={16}
                              className={modal.spinner}
                           />
                           <span>{func.translate('task_modal.loading_attachments')}</span>
                        </div>
                     ) : (
                        <TaskAttachmentUploader
                           key={state.selectedTask.id}
                           taskId={state.selectedTask.id}
                           initialAttachments={state.taskAttachments}
                           currentAccountId={param.currentAccount.account.id}
                           currentRole={param.currentAccount.role}
                           compact
                           onAttachmentsChange={(next) => {
                              func.setState({ taskAttachments: next });
                              func.refreshCalendar();
                           }}
                        />
                     )}
                  </div>
               </div>
            )}
         </Modal>
      </div>
   );
};
