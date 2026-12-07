'use client';

import Link from 'next/link';
import {
   AlertTriangle,
   Briefcase,
   Calendar,
   CalendarDays,
   ClipboardList,
   Eye,
   FileText,
   Layers,
   LayoutGrid,
   List,
   Plus,
   StickyNote,
   Tag,
   User,
   UsersRound,
} from 'lucide-react';

import { ConfirmModal } from '@admin-web/components/confirm-modal';
import { DataTable } from '@admin-web/components/datatable';
import { FormField } from '@admin-web/components/form-field';
import { LiveBadge } from '@admin-web/components/live-badge';
import { Modal } from '@admin-web/components/modal';
import { modalFormStyle } from '@admin-web/components/modal/form-style';
import { RowActions } from '@admin-web/components/row-actions';
import { ROUTE } from '@admin-web/routes/constants';

import {
   DELETE_SUBMISSION_MODAL_ID,
   DETAIL_SUBMISSION_MODAL_ID,
   formatIsoWeekTag,
   SAVE_SUBMISSION_MODAL_ID,
} from './constants';
import { useLogic } from './use-logic';
import { useStyle } from './use-style';

import type { Column, FilterTool } from '@admin-web/components/datatable/type';
import type * as Types from './type';

export const SubmissionManager: AdminWeb.Component<Types.Properties> = (properties) => {
   const { state, param, func } = useLogic(properties);
   const { root, header, banner, stats, cell, weekly, form: formStyle, detail } = useStyle;
   const { form: modalForm, grid, full_span, footer } = modalFormStyle;

   const isLeaderView = param.mode === 'leader';

   const renderOptionPill = (option: Types.OptionLite | null) => (
      <span className={cell.option_pill}>
         <span
            className={cell.color_dot}
            style={{ backgroundColor: option?.color ?? '#64748b' }}
         />
         <span>{func.formatOptionLabel(option)}</span>
      </span>
   );

   const renderTextPill = (value: string) => (
      <span className={cell.option_pill}>{value.trim() || func.translate('common.unassigned')}</span>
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
                       options: param.teams.map((team) => ({
                          value: team.id,
                          label: team.name,
                       })),
                    },
                 ],
              },
           ]
         : []),
      ...(param.brandSuggestions.length > 0
         ? [
              {
                 value: state.brandFilter,
                 onChange: (event: React.ChangeEvent<HTMLSelectElement>) =>
                    func.setState(event.target.value, 'brandFilter'),
                 options: [
                    {
                       label: func.translate('filters.brand_group'),
                       options: param.brandSuggestions.map((brand) => ({
                          value: brand,
                          label: brand,
                       })),
                    },
                 ],
              },
           ]
         : []),
      ...(param.submitTypeSuggestions.length > 0
         ? [
              {
                 value: state.submitTypeFilter,
                 onChange: (event: React.ChangeEvent<HTMLSelectElement>) =>
                    func.setState(event.target.value, 'submitTypeFilter'),
                 options: [
                    {
                       label: func.translate('filters.submit_type_group'),
                       options: param.submitTypeSuggestions.map((submitType) => ({
                          value: submitType,
                          label: submitType,
                       })),
                    },
                 ],
              },
           ]
         : []),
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
      ...(param.weekFilterOptions.length > 0
         ? [
              {
                 value: state.weekFilter,
                 onChange: (event: React.ChangeEvent<HTMLSelectElement>) =>
                    func.setState(event.target.value, 'weekFilter'),
                 options: [
                    {
                       label: func.translate('filters.week_group'),
                       options: param.weekFilterOptions,
                    },
                 ],
              },
           ]
         : []),
   ];

   const columns: Column<Types.SubmissionItem>[] = [
      {
         key: 'event_name',
         header: func.translate('columns.event'),
         emphasis: true,
         render: (row) => (
            <div className={cell.event_wrap}>
               <button
                  type="button"
                  className={cell.event_btn}
                  onClick={() => func.openDetailModal(row)}
               >
                  {row.event_name}
               </button>
               <span className={cell.brief_preview}>{row.event_brief}</span>
            </div>
         ),
      },
      {
         key: 'event_date',
         header: func.translate('columns.event_date'),
         render: (row) => (
            <div className={cell.date_wrap}>
               <span className={cell.date_text}>{row.event_date}</span>
               <span className={cell.week_badge}>{formatIsoWeekTag(row.iso_year, row.week_number)}</span>
            </div>
         ),
      },
      ...(isLeaderView
         ? [
              {
                 key: 'submitter',
                 header: func.translate('columns.submitter'),
                 render: (row: Types.SubmissionItem) => (
                    <div className={cell.person_wrap}>
                       <span className={cell.person_name}>
                          {row.member?.full_name ?? func.translate('common.unassigned')}
                       </span>
                       <span className={cell.person_meta}>{row.team?.name ?? '—'}</span>
                    </div>
                 ),
              },
           ]
         : [
              {
                 key: 'team',
                 header: func.translate('columns.team'),
                 render: (row: Types.SubmissionItem) => (
                    <span className={cell.person_name}>{row.team?.name ?? '—'}</span>
                 ),
              },
           ]),
      {
         key: 'brand',
         header: func.translate('columns.brand'),
         render: (row) => renderTextPill(row.brand_name),
      },
      {
         key: 'submit_type',
         header: func.translate('columns.submit_type'),
         render: (row) => renderTextPill(row.submit_type_name),
      },
      {
         key: 'member_role',
         header: func.translate('columns.member_role'),
         render: (row) => renderTextPill(row.member_role_name),
      },
      {
         key: 'status',
         header: func.translate('columns.status'),
         render: (row) =>
            param.canUpdateStatus && param.activeStatuses.length > 0 ? (
               <select
                  aria-label={func.translate('columns.status')}
                  value={row.status_id ?? ''}
                  disabled={param.isPending && state.updatingStatusId === row.id}
                  className={cell.status_select({
                     disabled: param.isPending && state.updatingStatusId === row.id,
                  })}
                  onChange={(event) => func.handleQuickStatusChange(row, event.target.value)}
               >
                  <option value="">{func.translate('common.unassigned')}</option>
                  {param.allStatuses.map((statusOption) => (
                     <option
                        key={statusOption.id}
                        value={statusOption.id}
                     >
                        {func.formatOptionLabel(statusOption)}
                     </option>
                  ))}
               </select>
            ) : (
               renderOptionPill(row.status)
            ),
      },
      ...(isLeaderView
         ? [
              {
                 key: 'sticky_notes',
                 header: func.translate('columns.notes_count'),
                 align: 'center' as const,
                 render: (row: Types.SubmissionItem) => (
                    <Link
                       href={`${ROUTE.LEADER.STICKY_NOTES}?submissionId=${row.id}`}
                       className={cell.notes_badge}
                    >
                       <StickyNote size={12} />
                       {row.stickyNoteCount}
                    </Link>
                 ),
              },
           ]
         : []),
      {
         key: 'actions',
         header: func.translate('columns.actions'),
         align: 'right',
         render: (row) => (
            <div className={cell.actions_row}>
               <button
                  type="button"
                  title={func.translate('actions.view_detail')}
                  aria-label={func.translate('actions.view_detail')}
                  className={cell.view_btn}
                  onClick={() => func.openDetailModal(row)}
               >
                  <Eye size={14} />
               </button>
               <RowActions
                  editLabel={func.translateRoot('common.actions.edit')}
                  deleteLabel={func.translateRoot('common.actions.delete')}
                  onEdit={func.canEditSubmission(row) ? () => func.openEditModal(row) : undefined}
                  onDelete={param.canDelete ? () => func.openDeleteModal(row) : undefined}
               />
            </div>
         ),
      },
   ];

   const createDisabled = param.missingPrerequisites.length > 0;

   return (
      <div className={root.wrapper}>
         <div className={header.row}>
            <div className={header.text}>
               <div className={header.title_row}>
                  <h1 className={header.title}>
                     {func.translate(isLeaderView ? 'leader_title' : 'member_title')}
                  </h1>
                  <LiveBadge status={param.realtimeStatus} />
               </div>
               <p className={header.subtitle}>
                  {func.translate(isLeaderView ? 'leader_subtitle' : 'member_subtitle')}
               </p>
            </div>

            <div className={header.actions}>
               <div className={header.layout_group}>
                  <button
                     type="button"
                     className={header.layout_btn({ active: state.layout === 'table' })}
                     onClick={() => func.setState('table', 'layout')}
                  >
                     <List size={14} />
                     <span>{func.translate('views.table')}</span>
                  </button>
                  <button
                     type="button"
                     className={header.layout_btn({ active: state.layout === 'weekly' })}
                     onClick={() => func.setState('weekly', 'layout')}
                  >
                     <LayoutGrid size={14} />
                     <span>{func.translate('views.weekly')}</span>
                  </button>
               </div>

               {param.canCreate && (
                  <button
                     type="button"
                     disabled={createDisabled}
                     className={header.create_btn({ disabled: createDisabled })}
                     onClick={func.openCreateModal}
                  >
                     <Plus size={16} />
                     <span>{func.translate('create_button')}</span>
                  </button>
               )}
            </div>
         </div>

         {param.missingPrerequisites.length > 0 && (
            <div className={banner.warning}>
               <div className={banner.text_group}>
                  <AlertTriangle size={18} />
                  <span>
                     {func.translate('prerequisites.banner', {
                        items: param.missingPrerequisites.join(', '),
                     })}
                  </span>
               </div>
               {param.isSuperAdmin && (
                  <Link
                     href={ROUTE.ADMIN.TEAMS}
                     className={banner.link}
                  >
                     {func.translate('prerequisites.open_admin_teams')}
                  </Link>
               )}
            </div>
         )}

         <div className={stats.grid}>
            <div className={stats.card}>
               <div className={stats.content}>
                  <span className={stats.label}>{func.translate('stats.total')}</span>
                  <span className={stats.value}>{param.summaryStats.total}</span>
                  <span className={stats.subtext}>
                     {func.translate('stats.filtered', { count: param.filteredSubmissions.length })}
                  </span>
               </div>
               <div className={stats.icon_box}>
                  <ClipboardList size={18} />
               </div>
            </div>

            <div className={stats.card}>
               <div className={stats.content}>
                  <span className={stats.label}>{func.translate('stats.upcoming')}</span>
                  <span className={stats.value}>{param.summaryStats.upcomingCount}</span>
                  <span className={stats.subtext}>{func.translate('stats.upcoming_sub')}</span>
               </div>
               <div className={stats.icon_box}>
                  <CalendarDays size={18} />
               </div>
            </div>

            <div className={stats.card}>
               <div className={stats.content}>
                  <span className={stats.label}>{func.translate('stats.iso_weeks')}</span>
                  <span className={stats.value}>{param.summaryStats.weeksCount}</span>
                  <span className={stats.subtext}>{func.translate('stats.iso_weeks_sub')}</span>
               </div>
               <div className={stats.icon_box}>
                  <Calendar size={18} />
               </div>
            </div>

            <div className={stats.card}>
               <div className={stats.content}>
                  <span className={stats.label}>{param.summaryStats.firstStatusLabel}</span>
                  <span className={stats.value}>{param.summaryStats.firstStatusCount}</span>
                  <span className={stats.subtext}>{func.translate('stats.first_status_sub')}</span>
               </div>
               <div className={stats.icon_box}>
                  <Layers size={18} />
               </div>
            </div>
         </div>

         {state.layout === 'table' ? (
            <DataTable
               title={func.translate(isLeaderView ? 'leader_table_title' : 'member_table_title')}
               totalCount={param.filteredSubmissions.length}
               rowKey="id"
               data={param.filteredSubmissions}
               columns={columns}
               searchTool={{
                  value: state.search,
                  placeholder: func.translate('search_placeholder'),
                  onChange: (event) => func.setState(event.target.value, 'search'),
               }}
               filterTools={filterTools}
            />
         ) : (
            <>
               <div className={weekly.controls}>
                  <div className={weekly.search_wrap}>
                     <input
                        type="search"
                        value={state.search}
                        placeholder={func.translate('search_placeholder')}
                        className={weekly.search_input}
                        onChange={(event) => func.setState(event.target.value, 'search')}
                     />
                  </div>
                  <div className={weekly.filters_wrap}>
                     {param.teams.length > 1 && (
                        <select
                           value={state.teamFilter}
                           className={weekly.filter_select}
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
                     {param.brandSuggestions.length > 0 && (
                        <select
                           value={state.brandFilter}
                           className={weekly.filter_select}
                           onChange={(event) => func.setState(event.target.value, 'brandFilter')}
                        >
                           <option value="">{func.translate('filters.brand_group')}</option>
                           {param.brandSuggestions.map((brand) => (
                              <option
                                 key={brand}
                                 value={brand}
                              >
                                 {brand}
                              </option>
                           ))}
                        </select>
                     )}
                     <select
                        value={state.statusFilter}
                        className={weekly.filter_select}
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
                  </div>
               </div>

               {param.weekGroups.length === 0 ? (
                  <div className={weekly.empty}>{func.translate('empty')}</div>
               ) : (
                  <div className={weekly.groups}>
                     {param.weekGroups.map((group) => (
                        <section
                           key={group.key}
                           className={weekly.group_card}
                        >
                           <div className={weekly.group_header}>
                              <div className={weekly.group_title_row}>
                                 <CalendarDays size={16} />
                                 <h2 className={weekly.group_title}>
                                    {formatIsoWeekTag(group.isoYear, group.weekNumber)}
                                 </h2>
                              </div>
                              <span className={weekly.group_count}>
                                 {func.translate('weekly.count', { count: group.items.length })}
                              </span>
                           </div>

                           <div className={weekly.cards_grid}>
                              {group.items.map((item) => (
                                 <article
                                    key={item.id}
                                    className={weekly.item_card}
                                 >
                                    <div className={weekly.item_top}>
                                       <button
                                          type="button"
                                          className={weekly.item_title}
                                          onClick={() => func.openDetailModal(item)}
                                       >
                                          {item.event_name}
                                       </button>
                                       <span className={cell.date_text}>{item.event_date}</span>
                                    </div>

                                    <p className={weekly.item_brief}>{item.event_brief}</p>

                                    <div className={weekly.pills_row}>
                                       {renderTextPill(item.brand_name)}
                                       {renderTextPill(item.submit_type_name)}
                                       {renderOptionPill(item.status)}
                                    </div>

                                    <div className={weekly.item_footer}>
                                       <span className={weekly.item_meta}>
                                          {isLeaderView
                                             ? `${item.member?.full_name ?? '—'} · ${item.team?.name ?? '—'}`
                                             : (item.team?.name ?? '—')}
                                       </span>
                                       {func.canEditSubmission(item) && (
                                          <button
                                             type="button"
                                             className={cell.event_btn}
                                             onClick={() => func.openEditModal(item)}
                                          >
                                             {func.translateRoot('common.actions.edit')}
                                          </button>
                                       )}
                                    </div>
                                 </article>
                              ))}
                           </div>
                        </section>
                     ))}
                  </div>
               )}
            </>
         )}

         <Modal
            id={SAVE_SUBMISSION_MODAL_ID}
            disabled={param.isPending}
            title={
               state.editingSubmission
                  ? func.translate('modal.edit_title')
                  : func.translate('modal.create_title')
            }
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
                     form="submission-save-form"
                     disabled={param.isPending}
                     className={footer.submit_button({ disabled: param.isPending })}
                  >
                     {state.editingSubmission
                        ? func.translateRoot(`common.actions.saving_${param.isPending}`)
                        : func.translateRoot(`common.actions.creating_${param.isPending}`)}
                  </button>
               </>
            )}
         >
            <form
               id="submission-save-form"
               className={modalForm}
               onSubmit={func.handleSubmit}
            >
               <div className={grid}>
                  <FormField
                     id="submission-event-name"
                     className={full_span}
                     Icon={FileText}
                     label={func.translate('fields.event_name')}
                     required
                     error={func.fieldError(param.errors.eventName?.message)}
                  >
                     <input
                        id="submission-event-name"
                        type="text"
                        placeholder={func.translate('fields.event_name_placeholder')}
                        className={formStyle.input}
                        {...func.register('eventName')}
                     />
                  </FormField>

                  <FormField
                     id="submission-team"
                     Icon={UsersRound}
                     label={func.translate('fields.team')}
                     required
                     error={func.fieldError(param.errors.teamId?.message)}
                  >
                     <select
                        id="submission-team"
                        disabled={Boolean(state.editingSubmission) && !param.isSuperAdmin && isLeaderView}
                        className={formStyle.select}
                        {...func.register('teamId')}
                     >
                        <option value="">{func.translate('fields.select_placeholder')}</option>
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

                  <FormField
                     id="submission-event-date"
                     Icon={Calendar}
                     label={func.translate('fields.event_date')}
                     required
                     hint={
                        param.previewIsoWeek
                           ? formatIsoWeekTag(param.previewIsoWeek.isoYear, param.previewIsoWeek.weekNumber)
                           : undefined
                     }
                     error={func.fieldError(param.errors.eventDate?.message)}
                  >
                     <input
                        id="submission-event-date"
                        type="date"
                        className={formStyle.input}
                        {...func.register('eventDate')}
                     />
                  </FormField>

                  <FormField
                     id="submission-brand"
                     Icon={Tag}
                     label={func.translateRoot('common.categories.brand')}
                     required
                     error={func.fieldError(param.errors.brandName?.message)}
                  >
                     <input
                        id="submission-brand"
                        type="text"
                        list="submission-brand-suggestions"
                        placeholder={func.translate('fields.brand_placeholder')}
                        className={formStyle.input}
                        {...func.register('brandName')}
                     />
                     <datalist id="submission-brand-suggestions">
                        {param.brandSuggestions.map((brand) => (
                           <option
                              key={brand}
                              value={brand}
                           />
                        ))}
                     </datalist>
                  </FormField>

                  <FormField
                     id="submission-submit-type"
                     Icon={Layers}
                     label={func.translateRoot('common.categories.submit_type')}
                     required
                     error={func.fieldError(param.errors.submitTypeName?.message)}
                  >
                     <input
                        id="submission-submit-type"
                        type="text"
                        list="submission-submit-type-suggestions"
                        placeholder={func.translate('fields.submit_type_placeholder')}
                        className={formStyle.input}
                        {...func.register('submitTypeName')}
                     />
                     <datalist id="submission-submit-type-suggestions">
                        {param.submitTypeSuggestions.map((submitType) => (
                           <option
                              key={submitType}
                              value={submitType}
                           />
                        ))}
                     </datalist>
                  </FormField>

                  <FormField
                     id="submission-member-role"
                     Icon={Briefcase}
                     label={func.translateRoot('common.categories.member_role')}
                     required
                     error={func.fieldError(param.errors.memberRoleName?.message)}
                  >
                     <input
                        id="submission-member-role"
                        type="text"
                        list="submission-member-role-suggestions"
                        placeholder={func.translate('fields.member_role_placeholder')}
                        className={formStyle.input}
                        {...func.register('memberRoleName')}
                     />
                     <datalist id="submission-member-role-suggestions">
                        {param.memberRoleSuggestions.map((memberRole) => (
                           <option
                              key={memberRole}
                              value={memberRole}
                           />
                        ))}
                     </datalist>
                  </FormField>

                  {param.canUpdateStatus && (
                     <FormField
                        id="submission-status"
                        Icon={ClipboardList}
                        label={func.translateRoot('common.categories.submission_status')}
                     >
                        <select
                           id="submission-status"
                           className={formStyle.select}
                           {...func.register('statusId')}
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
                  )}

                  {param.isSuperAdmin && param.selectableMembersForTeam.length > 0 && (
                     <FormField
                        id="submission-member"
                        className={full_span}
                        Icon={User}
                        label={func.translate('fields.submitter')}
                     >
                        <select
                           id="submission-member"
                           className={formStyle.select}
                           {...func.register('memberId')}
                        >
                           {param.selectableMembersForTeam.map((member) => (
                              <option
                                 key={member.id}
                                 value={member.id}
                              >
                                 {member.full_name} ({member.email})
                              </option>
                           ))}
                        </select>
                     </FormField>
                  )}

                  <FormField
                     id="submission-event-brief"
                     className={full_span}
                     multiline
                     Icon={FileText}
                     label={func.translate('fields.event_brief')}
                     required
                     error={func.fieldError(param.errors.eventBrief?.message)}
                  >
                     <textarea
                        id="submission-event-brief"
                        rows={5}
                        placeholder={func.translate('fields.event_brief_placeholder')}
                        className={formStyle.textarea}
                        {...func.register('eventBrief')}
                     />
                  </FormField>
               </div>
            </form>
         </Modal>

         <Modal
            id={DETAIL_SUBMISSION_MODAL_ID}
            title={state.detailSubmission?.event_name ?? func.translate('detail.title')}
            description={
               state.detailSubmission
                  ? `${state.detailSubmission.event_date} · ${formatIsoWeekTag(
                       state.detailSubmission.iso_year,
                       state.detailSubmission.week_number,
                    )}`
                  : undefined
            }
            style={{ width: '42rem' }}
            footer={(close) => (
               <>
                  <button
                     type="button"
                     className={footer.cancel_button}
                     onClick={close}
                  >
                     {func.translateRoot('common.actions.close')}
                  </button>
                  {state.detailSubmission && func.canEditSubmission(state.detailSubmission) && (
                     <button
                        type="button"
                        className={footer.submit_button()}
                        onClick={() => {
                           if (state.detailSubmission) {
                              func.openEditModal(state.detailSubmission);
                           }
                        }}
                     >
                        {func.translateRoot('common.actions.edit')}
                     </button>
                  )}
               </>
            )}
         >
            {state.detailSubmission && (
               <div className={detail.body}>
                  <div className={detail.top_meta}>
                     <span className={cell.week_badge}>
                        {formatIsoWeekTag(
                           state.detailSubmission.iso_year,
                           state.detailSubmission.week_number,
                        )}
                     </span>
                     {renderTextPill(state.detailSubmission.brand_name)}
                     {renderTextPill(state.detailSubmission.submit_type_name)}
                     {renderTextPill(state.detailSubmission.member_role_name)}
                     {renderOptionPill(state.detailSubmission.status)}
                  </div>

                  {param.canUpdateStatus && param.allStatuses.length > 0 && (
                     <div className={detail.status_bar}>
                        <span className={detail.status_label}>{func.translate('detail.review_status')}</span>
                        <select
                           value={state.detailSubmission.status_id ?? ''}
                           disabled={param.isPending && state.updatingStatusId === state.detailSubmission.id}
                           className={cell.status_select({
                              disabled: param.isPending && state.updatingStatusId === state.detailSubmission.id,
                           })}
                           onChange={(event) => {
                              if (state.detailSubmission) {
                                 func.handleQuickStatusChange(state.detailSubmission, event.target.value);
                              }
                           }}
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
                  )}

                  <div className={detail.grid}>
                     <div className={detail.field}>
                        <span className={detail.label}>{func.translate('columns.team')}</span>
                        <span className={detail.value}>{state.detailSubmission.team?.name ?? '—'}</span>
                     </div>
                     <div className={detail.field}>
                        <span className={detail.label}>{func.translate('columns.submitter')}</span>
                        <span className={detail.value}>
                           {state.detailSubmission.member?.full_name ?? '—'}
                        </span>
                     </div>
                     <div className={detail.field}>
                        <span className={detail.label}>{func.translate('fields.event_date')}</span>
                        <span className={detail.value}>{state.detailSubmission.event_date}</span>
                     </div>
                     {isLeaderView && (
                        <div className={detail.field}>
                           <span className={detail.label}>{func.translate('columns.notes_count')}</span>
                           <Link
                              href={`${ROUTE.LEADER.STICKY_NOTES}?submissionId=${state.detailSubmission.id}`}
                              className={cell.notes_badge}
                           >
                              <StickyNote size={12} />
                              {state.detailSubmission.stickyNoteCount}
                           </Link>
                        </div>
                     )}
                  </div>

                  <div className={detail.brief_section}>
                     <span className={detail.label}>{func.translate('fields.event_brief')}</span>
                     <div className={detail.brief_box}>{state.detailSubmission.event_brief}</div>
                  </div>
               </div>
            )}
         </Modal>

         {param.canDelete && (
            <ConfirmModal
               id={DELETE_SUBMISSION_MODAL_ID}
               title={func.translate('delete_modal.title')}
               description={func.translate('delete_modal.description')}
               message={func.translate('delete_modal.message', {
                  name: state.deletingSubmission?.event_name ?? '',
               })}
               cancelLabel={func.translateRoot('common.actions.cancel')}
               confirmLabel={func.translateRoot('common.actions.deleting_false')}
               loadingLabel={func.translateRoot('common.actions.deleting_true')}
               isLoading={param.isPending}
               onConfirm={func.handleConfirmDelete}
            />
         )}
      </div>
   );
};
