'use client';

import Link from 'next/link';
import {
   AlertTriangle,
   Calendar,
   CheckSquare,
   ClipboardList,
   Clock,
   ExternalLink,
   FileText,
   Flag,
   Kanban,
   Layers,
   LayoutGrid,
   Link2,
   List,
   Lock,
   Pencil,
   Plus,
   Radio,
   Square,
   StickyNote,
   Trash2,
   User,
   UserCheck,
   UsersRound,
} from 'lucide-react';

import { ConfirmModal } from '@admin-web/components/confirm-modal';
import { DataTable } from '@admin-web/components/datatable';
import { FormField } from '@admin-web/components/form-field';
import { LiveBadge } from '@admin-web/components/live-badge';
import { Modal } from '@admin-web/components/modal';
import { modalFormStyle } from '@admin-web/components/modal/form-style';
import { RowActions } from '@admin-web/components/row-actions';
import { getLocalizedLabel, TASK_PRIORITIES, TASK_TYPES } from '@admin-web/constants/marketing-workflow';
import { ROUTE } from '@admin-web/routes/constants';

import {
   DELETE_STICKY_NOTE_MODAL_ID,
   formatIsoWeekTag,
   isHttpUrl,
   SAVE_STICKY_NOTE_MODAL_ID,
   SPAWN_TASK_MODAL_ID,
} from './constants';
import { useLogic } from './use-logic';
import { useStyle } from './use-style';

import type { Column, FilterTool } from '@admin-web/components/datatable/type';
import type * as Types from './type';

export const StickyNoteBoard: AdminWeb.Component<Types.Properties> = (properties) => {
   const { state, param, func } = useLogic(properties);
   const { root, header, banner, stats, controls, board, table, form: formStyle, spawn } = useStyle;
   const { form: modalForm, grid, full_span, footer } = modalFormStyle;

   const editingHasTasks = Boolean(state.editingNote && state.editingNote.tasks.length > 0);
   const currentSpawnedTasks =
      (state.spawningForNote
         ? properties.stickyNotes.find((item) => item.id === state.spawningForNote?.id)?.tasks
         : undefined) ??
      state.spawningForNote?.tasks ??
      [];

   const renderOptionPill = (option: Types.OptionLite | null) => (
      <span className={board.option_pill}>
         <span
            className={board.color_dot}
            style={{ backgroundColor: option?.color ?? '#64748b' }}
         />
         <span>{func.formatOptionLabel(option)}</span>
      </span>
   );

   const filterTools: FilterTool[] = [
      ...(param.teams.length > 1
         ? [
              {
                 value: state.teamFilter,
                 onChange: (event: React.ChangeEvent<HTMLSelectElement>) =>
                    func.setState(event.target.value, 'teamFilter'),
                 options: [
                    {
                       label: func.translate('filters.team_group'),
                       options: param.teams.map((team) => ({ value: team.id, label: team.name })),
                    },
                 ],
              },
           ]
         : []),
      {
         value: state.submissionFilter,
         onChange: (event: React.ChangeEvent<HTMLSelectElement>) =>
            func.setState(event.target.value, 'submissionFilter'),
         options: [
            {
               label: func.translate('filters.submission_group'),
               options: param.submissions.map((sub) => ({
                  value: sub.id,
                  label: `${sub.event_name} (${formatIsoWeekTag(sub.iso_year, sub.week_number)})`,
               })),
            },
         ],
      },
      {
         value: state.formatFilter,
         onChange: (event: React.ChangeEvent<HTMLSelectElement>) =>
            func.setState(event.target.value, 'formatFilter'),
         options: [
            {
               label: func.translate('filters.format_group'),
               options: param.allFormats.map((opt) => ({
                  value: opt.id,
                  label: func.formatOptionLabel(opt),
               })),
            },
         ],
      },
      {
         value: state.statusFilter,
         onChange: (event: React.ChangeEvent<HTMLSelectElement>) =>
            func.setState(event.target.value, 'statusFilter'),
         options: [
            {
               label: func.translate('filters.status_group'),
               options: param.allStatuses.map((opt) => ({
                  value: opt.id,
                  label: func.formatOptionLabel(opt),
               })),
            },
         ],
      },
      {
         value: state.checkedFilter,
         onChange: (event: React.ChangeEvent<HTMLSelectElement>) =>
            func.setState(event.target.value as Types.CheckedFilter, 'checkedFilter'),
         options: [
            {
               label: func.translate('filters.checked_group'),
               options: [
                  { value: 'checked', label: func.translate('filters.checked_only') },
                  { value: 'unchecked', label: func.translate('filters.unchecked_only') },
               ],
            },
         ],
      },
   ];

   const tableColumns: Column<Types.StickyNoteItem>[] = [
      {
         key: 'is_checked',
         header: func.translate('columns.check'),
         align: 'center',
         render: (row) => (
            <button
               type="button"
               disabled={param.isPending && state.busyNoteId === row.id}
               className={board.check_btn({
                  checked: row.is_checked,
                  disabled: param.isPending && state.busyNoteId === row.id,
               })}
               onClick={() => func.handleToggleCheck(row)}
            >
               {row.is_checked ? <CheckSquare size={13} /> : <Square size={13} />}
            </button>
         ),
      },
      {
         key: 'title',
         header: func.translate('columns.note'),
         emphasis: true,
         render: (row) => (
            <div className={table.title_wrap}>
               <span className={table.title}>{row.title}</span>
               <span className={table.sub}>{row.content || row.output_requirement || '—'}</span>
            </div>
         ),
      },
      {
         key: 'submission',
         header: func.translate('columns.parent_submission'),
         render: (row) =>
            row.submission ? (
               <span className={board.parent_badge}>
                  {row.submission.event_name} ({formatIsoWeekTag(row.submission.iso_year, row.submission.week_number)})
               </span>
            ) : (
               <span className={board.standalone_badge}>{func.translate('common.standalone')}</span>
            ),
      },
      {
         key: 'content_format',
         header: func.translate('columns.format'),
         render: (row) => renderOptionPill(row.contentFormat),
      },
      {
         key: 'dates',
         header: func.translate('columns.dates'),
         render: (row) => (
            <div className={board.dates_row}>
               {row.deadline && (
                  <span className={board.date_chip}>
                     {func.translate('dates.deadline_short')}: {row.deadline}
                  </span>
               )}
               {row.air_date && (
                  <span className={board.air_chip}>
                     {func.translate('dates.air_short')}: {row.air_date}
                  </span>
               )}
            </div>
         ),
      },
      {
         key: 'status',
         header: func.translate('columns.status'),
         render: (row) => (
            <select
               aria-label={func.translate('columns.status')}
               value={row.status_id ?? ''}
               disabled={param.isPending && state.busyNoteId === row.id}
               className={board.status_select({
                  disabled: param.isPending && state.busyNoteId === row.id,
               })}
               onChange={(event) => func.handleQuickStatusChange(row, event.target.value)}
            >
               <option value="">{func.translate('common.unassigned')}</option>
               {param.allStatuses.map((opt) => (
                  <option
                     key={opt.id}
                     value={opt.id}
                  >
                     {func.formatOptionLabel(opt)}
                  </option>
               ))}
            </select>
         ),
      },
      {
         key: 'tasks',
         header: func.translate('columns.tasks'),
         align: 'center',
         render: (row) => (
            <span className={table.tasks_badge}>
               <Kanban size={12} />
               {row.tasks.length}
            </span>
         ),
      },
      {
         key: 'actions',
         header: func.translate('columns.actions'),
         align: 'right',
         render: (row) => (
            <div className={table.actions_row}>
               <button
                  type="button"
                  title={func.translate('actions.spawn_task')}
                  aria-label={func.translate('actions.spawn_task')}
                  className={board.icon_btn({ accent: true })}
                  onClick={() => func.openSpawnTaskModal(row)}
               >
                  <Kanban size={14} />
               </button>
               <RowActions
                  editLabel={func.translateRoot('common.actions.edit')}
                  deleteLabel={func.translateRoot('common.actions.delete')}
                  onEdit={() => func.openEditModal(row)}
                  onDelete={() => func.openDeleteModal(row)}
               />
            </div>
         ),
      },
   ];

   return (
      <div className={root.wrapper}>
         <div className={header.row}>
            <div className={header.text}>
               <div className={header.title_row}>
                  <h1 className={header.title}>{func.translate('title')}</h1>
                  <span className={header.private_badge}>
                     <Lock size={11} />
                     {func.translate('leader_only_badge')}
                  </span>
                  {param.teams.length > 0 && <LiveBadge status={param.realtimeStatus} />}
               </div>
               <p className={header.subtitle}>{func.translate('subtitle')}</p>
            </div>

            <div className={header.actions}>
               <div className={header.layout_group}>
                  <button
                     type="button"
                     className={header.layout_btn({ active: state.layout === 'board' })}
                     onClick={() => func.setState('board', 'layout')}
                  >
                     <LayoutGrid size={14} />
                     <span>{func.translate('views.board')}</span>
                  </button>
                  <button
                     type="button"
                     className={header.layout_btn({ active: state.layout === 'table' })}
                     onClick={() => func.setState('table', 'layout')}
                  >
                     <List size={14} />
                     <span>{func.translate('views.table')}</span>
                  </button>
               </div>

               <button
                  type="button"
                  disabled={!param.canCreateNote}
                  className={header.create_btn({ disabled: !param.canCreateNote })}
                  onClick={func.openCreateModal}
               >
                  <Plus size={16} />
                  <span>{func.translate('create_button')}</span>
               </button>
            </div>
         </div>

         {!param.canCreateNote && (
            <div className={banner.warning}>
               <div className={banner.text_group}>
                  <AlertTriangle size={18} />
                  <span>{func.translate('prerequisites.no_submissions_for_leader')}</span>
               </div>
               <Link
                  href={ROUTE.LEADER.SUBMISSIONS}
                  className={banner.link}
               >
                  {func.translate('prerequisites.open_submissions')}
               </Link>
            </div>
         )}

         {param.activeSubmissionFilterItem && (
            <div className={banner.info}>
               <div className={banner.text_group}>
                  <ClipboardList size={16} />
                  <span>
                     {func.translate('active_submission_banner', {
                        name: param.activeSubmissionFilterItem.event_name,
                        week: formatIsoWeekTag(
                           param.activeSubmissionFilterItem.iso_year,
                           param.activeSubmissionFilterItem.week_number,
                        ),
                     })}
                  </span>
               </div>
               <button
                  type="button"
                  className={banner.reset_btn}
                  onClick={() => func.setState('', 'submissionFilter')}
               >
                  {func.translate('clear_submission_filter')}
               </button>
            </div>
         )}

         <div className={stats.grid}>
            <div className={stats.card}>
               <div className={stats.content}>
                  <span className={stats.label}>{func.translate('stats.total')}</span>
                  <span className={stats.value}>{param.summaryStats.total}</span>
                  <span className={stats.subtext}>
                     {func.translate('stats.filtered', { count: param.filteredNotes.length })}
                  </span>
               </div>
               <div className={stats.icon_box}>
                  <StickyNote size={18} />
               </div>
            </div>

            <div className={stats.card}>
               <div className={stats.content}>
                  <span className={stats.label}>{func.translate('stats.checked')}</span>
                  <span className={stats.value}>{param.summaryStats.checkedCount}</span>
                  <span className={stats.subtext}>{func.translate('stats.checked_sub')}</span>
               </div>
               <div className={stats.icon_box}>
                  <CheckSquare size={18} />
               </div>
            </div>

            <div className={stats.card}>
               <div className={stats.content}>
                  <span className={stats.label}>{func.translate('stats.tasks_spawned')}</span>
                  <span className={stats.value}>{param.summaryStats.spawnedTasksCount}</span>
                  <span className={stats.subtext}>{func.translate('stats.tasks_spawned_sub')}</span>
               </div>
               <div className={stats.icon_box}>
                  <Kanban size={18} />
               </div>
            </div>

            <div className={stats.card}>
               <div className={stats.content}>
                  <span className={stats.label}>{func.translate('stats.submissions_covered')}</span>
                  <span className={stats.value}>{param.summaryStats.coveredSubmissions}</span>
                  <span className={stats.subtext}>{func.translate('stats.submissions_covered_sub')}</span>
               </div>
               <div className={stats.icon_box}>
                  <ClipboardList size={18} />
               </div>
            </div>
         </div>

         {state.layout === 'table' ? (
            <DataTable
               title={func.translate('table_title')}
               totalCount={param.filteredNotes.length}
               rowKey="id"
               data={param.filteredNotes}
               columns={tableColumns}
               searchTool={{
                  value: state.search,
                  placeholder: func.translate('search_placeholder'),
                  onChange: (event) => func.setState(event.target.value, 'search'),
               }}
               filterTools={filterTools}
            />
         ) : (
            <>
               <div className={controls.bar}>
                  <input
                     type="search"
                     value={state.search}
                     placeholder={func.translate('search_placeholder')}
                     className={controls.search_input}
                     onChange={(event) => func.setState(event.target.value, 'search')}
                  />

                  <div className={controls.filters_wrap}>
                     {param.teams.length > 1 && (
                        <select
                           value={state.teamFilter}
                           className={controls.filter_select}
                           onChange={(event) => func.setState(event.target.value, 'teamFilter')}
                        >
                           <option value="">{func.translate('filters.team_group')}</option>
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

                     <select
                        value={state.submissionFilter}
                        className={controls.filter_select}
                        onChange={(event) => func.setState(event.target.value, 'submissionFilter')}
                     >
                        <option value="">{func.translate('filters.submission_group')}</option>
                        {param.submissions.map((sub) => (
                           <option
                              key={sub.id}
                              value={sub.id}
                           >
                              {sub.event_name}
                           </option>
                        ))}
                     </select>

                     <select
                        value={state.formatFilter}
                        className={controls.filter_select}
                        onChange={(event) => func.setState(event.target.value, 'formatFilter')}
                     >
                        <option value="">{func.translate('filters.format_group')}</option>
                        {param.allFormats.map((opt) => (
                           <option
                              key={opt.id}
                              value={opt.id}
                           >
                              {func.formatOptionLabel(opt)}
                           </option>
                        ))}
                     </select>

                     <select
                        value={state.statusFilter}
                        className={controls.filter_select}
                        onChange={(event) => func.setState(event.target.value, 'statusFilter')}
                     >
                        <option value="">{func.translate('filters.status_group')}</option>
                        {param.allStatuses.map((opt) => (
                           <option
                              key={opt.id}
                              value={opt.id}
                           >
                              {func.formatOptionLabel(opt)}
                           </option>
                        ))}
                     </select>

                     <select
                        value={state.checkedFilter}
                        className={controls.filter_select}
                        onChange={(event) =>
                           func.setState(event.target.value as Types.CheckedFilter, 'checkedFilter')
                        }
                     >
                        <option value="">{func.translate('filters.checked_group')}</option>
                        <option value="checked">{func.translate('filters.checked_only')}</option>
                        <option value="unchecked">{func.translate('filters.unchecked_only')}</option>
                     </select>
                  </div>
               </div>

               {param.filteredNotes.length === 0 ? (
                  <div className={board.empty}>{func.translate('empty')}</div>
               ) : (
                  <div className={board.grid}>
                     {param.filteredNotes.map((note) => {
                        const accentColor = note.status?.color ?? note.contentFormat?.color ?? '#7c3aed';
                        const isBusy = param.isPending && state.busyNoteId === note.id;

                        return (
                           <article
                              key={note.id}
                              className={board.card}
                           >
                              <div
                                 className={board.accent_bar}
                                 style={{ backgroundColor: accentColor }}
                              />

                              <div className={board.body}>
                                 <div className={board.top_row}>
                                    <button
                                       type="button"
                                       disabled={isBusy}
                                       className={board.check_btn({
                                          checked: note.is_checked,
                                          disabled: isBusy,
                                       })}
                                       onClick={() => func.handleToggleCheck(note)}
                                    >
                                       {note.is_checked ? <CheckSquare size={13} /> : <Square size={13} />}
                                       <span>
                                          {note.is_checked
                                             ? func.translate('card.checked_true')
                                             : func.translate('card.checked_false')}
                                       </span>
                                    </button>

                                    <select
                                       aria-label={func.translate('columns.status')}
                                       value={note.status_id ?? ''}
                                       disabled={isBusy}
                                       className={board.status_select({ disabled: isBusy })}
                                       onChange={(event) =>
                                          func.handleQuickStatusChange(note, event.target.value)
                                       }
                                    >
                                       <option value="">{func.translate('common.unassigned')}</option>
                                       {param.allStatuses.map((opt) => (
                                          <option
                                             key={opt.id}
                                             value={opt.id}
                                          >
                                             {func.formatOptionLabel(opt)}
                                          </option>
                                       ))}
                                    </select>
                                 </div>

                                 <div className={board.parent_row}>
                                    {note.submission ? (
                                       <span className={board.parent_badge}>
                                          <ClipboardList size={11} />
                                          {note.submission.event_name}
                                       </span>
                                    ) : (
                                       <span className={board.standalone_badge}>
                                          {func.translate('common.standalone')}
                                       </span>
                                    )}
                                    {note.team && <span className={board.parent_badge}>{note.team.name}</span>}
                                 </div>

                                 <h2 className={board.title}>{note.title}</h2>

                                 {note.content && <p className={board.content}>{note.content}</p>}

                                 <div className={board.pills_row}>
                                    {note.contentFormat && renderOptionPill(note.contentFormat)}
                                 </div>

                                 {(note.output_requirement || note.content_direction_ref) && (
                                    <div className={board.detail_box}>
                                       {note.output_requirement && (
                                          <div className={board.detail_line}>
                                             <strong>{func.translate('card.output_short')}:</strong>
                                             <span>{note.output_requirement}</span>
                                          </div>
                                       )}
                                       {note.content_direction_ref &&
                                          (isHttpUrl(note.content_direction_ref) ? (
                                             <a
                                                href={note.content_direction_ref}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className={board.ref_link}
                                             >
                                                <ExternalLink size={12} />
                                                <span>{func.translate('card.open_direction_ref')}</span>
                                             </a>
                                          ) : (
                                             <div className={board.detail_line}>
                                                <strong>{func.translate('card.ref_short')}:</strong>
                                                <span>{note.content_direction_ref}</span>
                                             </div>
                                          ))}
                                    </div>
                                 )}

                                 {(note.input_date || note.deadline || note.air_date) && (
                                    <div className={board.dates_row}>
                                       {note.input_date && (
                                          <span className={board.date_chip}>
                                             {func.translate('dates.input_short')}: {note.input_date}
                                          </span>
                                       )}
                                       {note.deadline && (
                                          <span className={board.date_chip}>
                                             <Calendar size={11} />
                                             {func.translate('dates.deadline_short')}: {note.deadline}
                                          </span>
                                       )}
                                       {note.air_date && (
                                          <span className={board.air_chip}>
                                             <Radio size={11} />
                                             {func.translate('dates.air_short')}: {note.air_date}
                                          </span>
                                       )}
                                    </div>
                                 )}
                              </div>

                              <div className={board.footer}>
                                 <button
                                    type="button"
                                    className={board.spawn_btn}
                                    onClick={() => func.openSpawnTaskModal(note)}
                                 >
                                    <Kanban size={13} />
                                    <span>
                                       {func.translate('card.tasks_cta', { count: note.tasks.length })}
                                    </span>
                                 </button>

                                 <div className={board.card_actions}>
                                    <button
                                       type="button"
                                       title={func.translateRoot('common.actions.edit')}
                                       aria-label={func.translateRoot('common.actions.edit')}
                                       className={board.icon_btn()}
                                       onClick={() => func.openEditModal(note)}
                                    >
                                       <Pencil size={14} />
                                    </button>
                                    <button
                                       type="button"
                                       title={func.translateRoot('common.actions.delete')}
                                       aria-label={func.translateRoot('common.actions.delete')}
                                       className={board.icon_btn({ danger: true })}
                                       onClick={() => func.openDeleteModal(note)}
                                    >
                                       <Trash2 size={14} />
                                    </button>
                                 </div>
                              </div>
                           </article>
                        );
                     })}
                  </div>
               )}
            </>
         )}

         <Modal
            id={SAVE_STICKY_NOTE_MODAL_ID}
            disabled={param.isPending}
            title={
               state.editingNote ? func.translate('modal.edit_title') : func.translate('modal.create_title')
            }
            description={func.translate('modal.description')}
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
                     form="sticky-note-save-form"
                     disabled={param.isPending}
                     className={footer.submit_button({ disabled: param.isPending })}
                  >
                     {state.editingNote
                        ? func.translateRoot(`common.actions.saving_${param.isPending}`)
                        : func.translateRoot(`common.actions.creating_${param.isPending}`)}
                  </button>
               </>
            )}
         >
            <form
               id="sticky-note-save-form"
               className={modalForm}
               onSubmit={func.handleSaveNote}
            >
               <div className={grid}>
                  <FormField
                     id="sticky-submission"
                     className={full_span}
                     Icon={ClipboardList}
                     label={func.translate('fields.submission')}
                     required={!param.isSuperAdmin}
                     hint={
                        editingHasTasks
                           ? func.translate('fields.team_locked_hint')
                           : param.isSuperAdmin
                             ? func.translate('fields.standalone_allowed_hint')
                             : undefined
                     }
                  >
                     <select
                        id="sticky-submission"
                        disabled={editingHasTasks}
                        className={formStyle.select}
                        {...func.registerNote('submissionId')}
                     >
                        {param.isSuperAdmin && (
                           <option value="">{func.translate('fields.standalone_option')}</option>
                        )}
                        {!param.isSuperAdmin && (
                           <option value="">{func.translate('fields.select_submission')}</option>
                        )}
                        {param.submissions.map((sub) => (
                           <option
                              key={sub.id}
                              value={sub.id}
                           >
                              {sub.event_name} ({sub.event_date} · {formatIsoWeekTag(sub.iso_year, sub.week_number)})
                           </option>
                        ))}
                     </select>
                  </FormField>

                  {param.isSuperAdmin && !param.selectedSubmissionInForm && (
                     <FormField
                        id="sticky-team"
                        className={full_span}
                        Icon={UsersRound}
                        label={func.translate('fields.team')}
                        required
                     >
                        <select
                           id="sticky-team"
                           disabled={editingHasTasks}
                           className={formStyle.select}
                           {...func.registerNote('teamId')}
                        >
                           <option value="">{func.translate('fields.select_option')}</option>
                           {param.teams.map((team) => (
                              <option
                                 key={team.id}
                                 value={team.id}
                              >
                                 {team.name}
                              </option>
                           ))}
                        </select>
                     </FormField>
                  )}

                  <FormField
                     id="sticky-title"
                     className={full_span}
                     Icon={StickyNote}
                     label={func.translate('fields.title')}
                     required
                     error={func.fieldError(param.noteErrors.title?.message)}
                  >
                     <input
                        id="sticky-title"
                        type="text"
                        placeholder={func.translate('fields.title_placeholder')}
                        className={formStyle.input}
                        {...func.registerNote('title')}
                     />
                  </FormField>

                  <FormField
                     id="sticky-format"
                     Icon={Layers}
                     label={func.translateRoot('common.categories.content_format')}
                  >
                     <select
                        id="sticky-format"
                        className={formStyle.select}
                        {...func.registerNote('contentFormatId')}
                     >
                        <option value="">{func.translate('common.unassigned')}</option>
                        {param.activeFormats.map((opt) => (
                           <option
                              key={opt.id}
                              value={opt.id}
                           >
                              {func.formatOptionLabel(opt)}
                           </option>
                        ))}
                     </select>
                  </FormField>

                  <FormField
                     id="sticky-status"
                     Icon={ClipboardList}
                     label={func.translateRoot('common.categories.sticky_note_status')}
                  >
                     <select
                        id="sticky-status"
                        className={formStyle.select}
                        {...func.registerNote('statusId')}
                     >
                        <option value="">{func.translate('common.unassigned')}</option>
                        {param.activeStatuses.map((opt) => (
                           <option
                              key={opt.id}
                              value={opt.id}
                           >
                              {func.formatOptionLabel(opt)}
                           </option>
                        ))}
                     </select>
                  </FormField>

                  <FormField
                     id="sticky-content"
                     className={full_span}
                     multiline
                     Icon={FileText}
                     label={func.translate('fields.content')}
                  >
                     <textarea
                        id="sticky-content"
                        rows={3}
                        placeholder={func.translate('fields.content_placeholder')}
                        className={formStyle.textarea}
                        {...func.registerNote('content')}
                     />
                  </FormField>

                  <FormField
                     id="sticky-output"
                     Icon={FileText}
                     label={func.translate('fields.output_requirement')}
                  >
                     <input
                        id="sticky-output"
                        type="text"
                        placeholder={func.translate('fields.output_placeholder')}
                        className={formStyle.input}
                        {...func.registerNote('outputRequirement')}
                     />
                  </FormField>

                  <FormField
                     id="sticky-ref"
                     Icon={Link2}
                     label={func.translate('fields.direction_ref')}
                  >
                     <input
                        id="sticky-ref"
                        type="text"
                        placeholder={func.translate('fields.direction_ref_placeholder')}
                        className={formStyle.input}
                        {...func.registerNote('contentDirectionRef')}
                     />
                  </FormField>

                  <FormField
                     id="sticky-input-date"
                     Icon={Calendar}
                     label={func.translate('fields.input_date')}
                     error={func.fieldError(param.noteErrors.inputDate?.message)}
                  >
                     <input
                        id="sticky-input-date"
                        type="date"
                        className={formStyle.input}
                        {...func.registerNote('inputDate')}
                     />
                  </FormField>

                  <FormField
                     id="sticky-deadline"
                     Icon={Calendar}
                     label={func.translate('fields.deadline')}
                     error={func.fieldError(param.noteErrors.deadline?.message)}
                  >
                     <input
                        id="sticky-deadline"
                        type="date"
                        className={formStyle.input}
                        {...func.registerNote('deadline')}
                     />
                  </FormField>

                  <FormField
                     id="sticky-air-date"
                     Icon={Radio}
                     label={func.translate('fields.air_date')}
                     error={func.fieldError(param.noteErrors.airDate?.message)}
                  >
                     <input
                        id="sticky-air-date"
                        type="date"
                        className={formStyle.input}
                        {...func.registerNote('airDate')}
                     />
                  </FormField>

                  <FormField
                     id="sticky-notes"
                     className={full_span}
                     multiline
                     Icon={FileText}
                     label={func.translate('fields.notes')}
                  >
                     <textarea
                        id="sticky-notes"
                        rows={2}
                        placeholder={func.translate('fields.notes_placeholder')}
                        className={formStyle.textarea}
                        {...func.registerNote('notes')}
                     />
                  </FormField>

                  <label className={formStyle.checkbox_row}>
                     <input
                        type="checkbox"
                        {...func.registerNote('isChecked')}
                     />
                     <span className={formStyle.checkbox_label}>{func.translate('fields.is_checked')}</span>
                  </label>
               </div>
            </form>
         </Modal>

         <Modal
            id={SPAWN_TASK_MODAL_ID}
            disabled={param.isPending}
            title={func.translate('spawn_modal.title')}
            description={func.translate('spawn_modal.description')}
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
                     type="submit"
                     form="sticky-note-spawn-task-form"
                     disabled={param.isPending || !param.spawnInitialColumn}
                     className={footer.submit_button({
                        disabled: param.isPending || !param.spawnInitialColumn,
                     })}
                  >
                     {func.translate(`spawn_modal.submit_${param.isPending}`)}
                  </button>
               </>
            )}
         >
            {state.spawningForNote && (
               <div className={spawn.context}>
                  <div className={spawn.context_card}>
                     <span className={spawn.context_title}>{state.spawningForNote.title}</span>
                     <div className={spawn.context_meta}>
                        <span>{state.spawningForNote.team?.name ?? '—'}</span>
                        {param.spawnInitialColumn && (
                           <span className={board.option_pill}>
                              <span
                                 className={board.color_dot}
                                 style={{ backgroundColor: param.spawnInitialColumn.color }}
                              />
                              <span>
                                 {func.translate('spawn_modal.initial_column', {
                                    column: getLocalizedLabel(
                                       param.spawnInitialColumn.label_i18n,
                                       param.locale,
                                    ),
                                 })}
                              </span>
                           </span>
                        )}
                     </div>
                  </div>

                  {!param.spawnInitialColumn && (
                     <div className={spawn.workflow_warn}>
                        <span>{func.translate('spawn_modal.workflow_missing')}</span>
                        <Link
                           href={
                              param.isSuperAdmin
                                 ? ROUTE.ADMIN.TEAM_WORKFLOW(state.spawningForNote.team_id)
                                 : `${ROUTE.LEADER.WORKFLOW}?teamId=${state.spawningForNote.team_id}`
                           }
                           className={banner.link}
                        >
                           {func.translate('spawn_modal.configure_workflow')}
                        </Link>
                     </div>
                  )}

                  {currentSpawnedTasks.length > 0 && (
                     <div className={spawn.existing_box}>
                        <span className={spawn.existing_heading}>
                           {func.translate('spawn_modal.existing_tasks', {
                              count: currentSpawnedTasks.length,
                           })}
                        </span>
                        <div className={spawn.existing_list}>
                           {currentSpawnedTasks.map((task) => (
                              <div
                                 key={task.id}
                                 className={spawn.existing_item}
                              >
                                 <span className={spawn.existing_title}>{task.title}</span>
                                 <div className={spawn.existing_right}>
                                    <span>{task.assignee?.full_name ?? '—'}</span>
                                    <span>·</span>
                                    <span>
                                       {task.column
                                          ? getLocalizedLabel(task.column.label_i18n, param.locale)
                                          : '—'}
                                    </span>
                                 </div>
                              </div>
                           ))}
                        </div>
                     </div>
                  )}
               </div>
            )}

            <form
               id="sticky-note-spawn-task-form"
               className={modalForm}
               onSubmit={func.handleSpawnTask}
            >
               <div className={grid}>
                  <FormField
                     id="spawn-task-title"
                     className={full_span}
                     Icon={Kanban}
                     label={func.translate('spawn_modal.fields.title')}
                     required
                     error={func.fieldError(param.taskErrors.title?.message)}
                  >
                     <input
                        id="spawn-task-title"
                        type="text"
                        placeholder={func.translate('spawn_modal.fields.title_placeholder')}
                        className={formStyle.input}
                        {...func.registerTask('title')}
                     />
                  </FormField>

                  <FormField
                     id="spawn-task-assignee"
                     Icon={User}
                     label={func.translate('spawn_modal.fields.assignee')}
                     required
                     error={func.fieldError(param.taskErrors.assigneeId?.message)}
                  >
                     <select
                        id="spawn-task-assignee"
                        className={formStyle.select}
                        {...func.registerTask('assigneeId')}
                     >
                        <option value="">{func.translate('fields.select_option')}</option>
                        {param.spawnTeamRoster.map((member) => (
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
                     id="spawn-task-reviewer"
                     Icon={UserCheck}
                     label={func.translateRoot('features.kanban.fields.reviewer')}
                  >
                     <select
                        id="spawn-task-reviewer"
                        className={formStyle.select}
                        {...func.registerTask('reviewerId')}
                     >
                        <option value="">{func.translateRoot('features.kanban.fields.no_reviewer')}</option>
                        {param.spawnTeamRoster.map((member) => (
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
                     id="spawn-task-priority"
                     Icon={Flag}
                     label={func.translateRoot('features.kanban.fields.priority')}
                  >
                     <select
                        id="spawn-task-priority"
                        className={formStyle.select}
                        {...func.registerTask('priority')}
                     >
                        {TASK_PRIORITIES.map((priority) => (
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
                     id="spawn-task-type"
                     Icon={Layers}
                     label={func.translateRoot('features.kanban.fields.task_type')}
                  >
                     <select
                        id="spawn-task-type"
                        className={formStyle.select}
                        {...func.registerTask('taskType')}
                     >
                        {TASK_TYPES.map((taskType) => (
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
                     id="spawn-task-start"
                     Icon={Calendar}
                     label={func.translate('spawn_modal.fields.start_date')}
                     required
                     error={func.fieldError(param.taskErrors.startDate?.message)}
                  >
                     <input
                        id="spawn-task-start"
                        type="date"
                        className={formStyle.input}
                        {...func.registerTask('startDate')}
                     />
                  </FormField>

                  <FormField
                     id="spawn-task-deadline"
                     Icon={Calendar}
                     label={func.translate('spawn_modal.fields.deadline')}
                     required
                     error={func.fieldError(param.taskErrors.deadline?.message)}
                  >
                     <input
                        id="spawn-task-deadline"
                        type="date"
                        className={formStyle.input}
                        {...func.registerTask('deadline')}
                     />
                  </FormField>

                  <FormField
                     id="spawn-task-air-date"
                     Icon={Radio}
                     label={func.translate('spawn_modal.fields.air_date')}
                     error={func.fieldError(param.taskErrors.airDate?.message)}
                  >
                     <input
                        id="spawn-task-air-date"
                        type="date"
                        className={formStyle.input}
                        {...func.registerTask('airDate')}
                     />
                  </FormField>

                  <FormField
                     id="spawn-task-hours"
                     Icon={Clock}
                     label={func.translateRoot('features.kanban.fields.estimated_hours')}
                  >
                     <input
                        id="spawn-task-hours"
                        type="number"
                        step="0.5"
                        min="0"
                        placeholder="e.g. 4"
                        className={formStyle.input}
                        {...func.registerTask('estimatedHours')}
                     />
                  </FormField>

                  <FormField
                     id="spawn-task-description"
                     className={full_span}
                     multiline
                     Icon={FileText}
                     label={func.translate('spawn_modal.fields.description')}
                  >
                     <textarea
                        id="spawn-task-description"
                        rows={3}
                        className={formStyle.textarea}
                        {...func.registerTask('description')}
                     />
                  </FormField>

                  <FormField
                     id="spawn-task-notes"
                     className={full_span}
                     multiline
                     Icon={FileText}
                     label={func.translate('spawn_modal.fields.notes')}
                  >
                     <textarea
                        id="spawn-task-notes"
                        rows={2}
                        className={formStyle.textarea}
                        {...func.registerTask('notes')}
                     />
                  </FormField>
               </div>
            </form>
         </Modal>

         <ConfirmModal
            id={DELETE_STICKY_NOTE_MODAL_ID}
            title={func.translate('delete_modal.title')}
            description={func.translate('delete_modal.description')}
            message={func.translate('delete_modal.message', {
               title: state.deletingNote?.title ?? '',
               taskCount: state.deletingNote?.tasks.length ?? 0,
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
