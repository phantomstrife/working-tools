'use client';

import { Download, FileSpreadsheet, Mail, Plus, RefreshCw, Send, Upload } from 'lucide-react';

import { ConfirmModal } from '@admin-web/components/confirm-modal';
import { DataTable } from '@admin-web/components/datatable';
import { Modal } from '@admin-web/components/modal';
import { RowActions } from '@admin-web/components/row-actions';
import { AttendantForm } from '@admin-web/features/game-lucky-draw/attendant-form';
import { AttendantImport } from '@admin-web/features/game-lucky-draw/attendant-import';
import { AttendantUpdateCsv } from '@admin-web/features/game-lucky-draw/attendant-update-csv';
import { CsvExportModal } from '@admin-web/features/game-lucky-draw/csv-export-modal';

import { MODAL_ID, isAbsentForfeited } from './constants';
import { useLogic } from './use-logic';
import { useStyle } from './use-style';

import type * as Types from './type';

export const AttendantsDatatable: AdminWeb.Component<Types.Properties> = (properties) => {
   const { param, func } = useLogic(properties);
   const { cell } = useStyle;

   return (
      <>
         <DataTable
            columnStorageKey="lucky-draw-attendants"
            title={func.translate('title')}
            totalCount={param.totalCount}
            isLoading={param.isLoading}
            tools={[
               {
                  key: 'import',
                  label: func.translate('actions.import_csv'),
                  icon: Upload,
                  disabled: param.isLoading,
                  onClick: func.handleImportCsv,
               },
               {
                  key: 'update-csv',
                  label: func.translate('actions.update_csv'),
                  icon: RefreshCw,
                  disabled: param.isLoading,
                  onClick: func.handleUpdateCsv,
               },
               {
                  key: 'send-emails',
                  label: param.isSendingEmails
                     ? func.translate('actions.sending_emails')
                     : func.translate('actions.send_emails'),
                  icon: Mail,
                  batchSelect: true,
                  disabled: param.isLoading || param.isSendingEmails || param.isSendingAllEmails,
                  onClick: func.handleSendEmails,
               },
               {
                  key: 'send-all-emails',
                  label: param.isSendingAllEmails
                     ? func.translate('actions.sending_all_emails')
                     : func.translate('actions.send_all_emails'),
                  icon: Send,
                  disabled: param.isLoading || param.isSendingEmails || param.isSendingAllEmails,
                  onClick: func.handleSendAllEmails,
               },
               {
                  key: 'export-attendants',
                  label: func.translate('actions.export_attendants'),
                  icon: FileSpreadsheet,
                  disabled: param.isLoading,
                  onClick: func.handleExportAttendants,
               },
               {
                  key: 'export',
                  label: func.translate('actions.export_winners'),
                  icon: Download,
                  disabled: param.isLoading,
                  onClick: func.handleExportWinners,
               },
               {
                  key: 'create',
                  label: func.translate('actions.create'),
                  icon: Plus,
                  variant: 'primary',
                  disabled: param.isLoading,
                  onClick: func.handleCreate,
               },
            ]}
            searchTool={{
               placeholder: func.translate('toolbar.search_placeholder'),
               onChange: func.handleSearchChange,
            }}
            filterTools={[
               {
                  options: [
                     {
                        label: func.translate('toolbar.filters.checkin_group'),
                        options: [
                           {
                              label: func.translate('toolbar.filters.checked_in'),
                              value: 'CHECKED_IN',
                           },
                           {
                              label: func.translate('toolbar.filters.not_checked_in'),
                              value: 'NOT_CHECKED_IN',
                           },
                        ],
                     },
                     {
                        label: func.translate('toolbar.filters.winner_group'),
                        options: [
                           {
                              label: func.translate('toolbar.filters.winner'),
                              value: 'WINNER',
                           },
                           {
                              label: func.translate('toolbar.filters.not_winner'),
                              value: 'NOT_WINNER',
                           },
                           {
                              label: func.translate('toolbar.filters.absent'),
                              value: 'ABSENT_FORFEITED',
                           },
                        ],
                     },
                     {
                        label: func.translate('toolbar.filters.email_group'),
                        options: [
                           {
                              label: func.translate('toolbar.filters.email_sent'),
                              value: 'EMAIL_SENT',
                           },
                           {
                              label: func.translate('toolbar.filters.email_pending'),
                              value: 'EMAIL_PENDING',
                           },
                        ],
                     },
                     {
                        label: func.translate('toolbar.filters.eligibility_group'),
                        options: [
                           {
                              label: func.translate('toolbar.filters.draw_eligible'),
                              value: 'DRAW_ELIGIBLE',
                           },
                           {
                              label: func.translate('toolbar.filters.draw_ineligible'),
                              value: 'DRAW_INELIGIBLE',
                           },
                        ],
                     },
                  ],
                  onChange: func.handleFilterChange,
               },
            ]}
            data={param.attendants}
            columns={[
               {
                  key: 'is_checked_in',
                  header: func.translate('table.headers.checked_in'),
                  render: (row) => (
                     <span
                        className={cell.status_badge({
                           variant: row.is_checked_in ? 'checkedIn' : 'notCheckedIn',
                        })}
                     >
                        {row.is_checked_in
                           ? func.translate('table.badges.checked_in')
                           : func.translate('table.badges.pending')}
                     </span>
                  ),
               },
               {
                  key: 'ticket_code',
                  header: func.translate('table.headers.ticket_code'),
                  hideable: false,
                  render: (row) => <span className={cell.ticket_badge}>{row.ticket_code}</span>,
               },
               {
                  key: 'full_name',
                  header: func.translate('table.headers.full_name'),
                  emphasis: true,
                  hideable: false,
                  render: (row) =>
                     row.full_name?.trim()
                        ? [row.salutation?.trim(), row.full_name.trim()].filter(Boolean).join(' ')
                        : '—',
               },
               {
                  key: 'company_name',
                  header: func.translate('table.headers.company_name'),
               },
               {
                  key: 'department',
                  header: func.translate('table.headers.department'),
               },
               {
                  key: 'group_name',
                  header: func.translate('table.headers.group_name'),
               },
               {
                  key: 'phone',
                  header: func.translate('table.headers.phone'),
               },
               {
                  key: 'email',
                  header: func.translate('table.headers.email'),
               },
               {
                  key: 'citizen_id',
                  header: func.translate('table.headers.citizen_id'),
               },
               {
                  key: 'representative',
                  header: func.translate('table.headers.representative'),
                  render: (row) =>
                     row.representative?.trim()
                        ? [row.representative_salutation?.trim(), row.representative.trim()].filter(Boolean).join(' ')
                        : '—',
               },
               {
                  key: 'representative_phone',
                  header: func.translate('table.headers.representative_phone'),
               },
               {
                  key: 'sale_in_charge',
                  header: func.translate('table.headers.sale_in_charge'),
               },
               {
                  key: 'accommodation',
                  header: func.translate('table.headers.accommodation'),
                  render: (row) => {
                     const isVip = Boolean(row.accommodation);

                     return (
                        <span
                           className={cell.status_badge({
                              variant: isVip ? 'accommodation_true' : 'accommodation_false',
                           })}
                        >
                           {isVip
                              ? func.translate('table.badges.accommodation_true')
                              : func.translate('table.badges.accommodation_false')}
                        </span>
                     );
                  },
               },
               {
                  key: 'email_status',
                  header: func.translate('table.headers.email_status'),
                  render: (row) => {
                     const status = row.email_status ?? 'NOT_SENT';

                     return (
                        <span
                           className={cell.status_badge({
                              variant: `email_${status}`,
                           })}
                        >
                           {func.translate(`table.badges.email_${status}`)}
                        </span>
                     );
                  },
               },
               {
                  key: 'is_draw_eligible',
                  header: func.translate('table.headers.draw_eligible'),
                  align: 'center',
                  render: (row) => {
                     const isEligible = Boolean(row.is_draw_eligible);
                     const isRowPending = Boolean(param.togglingEligibilityIds[row.id]);

                     return (
                        <button
                           type="button"
                           role="switch"
                           aria-checked={isEligible}
                           aria-label={func.translate(
                              isEligible ? 'table.toggle.disable_aria' : 'table.toggle.enable_aria',
                              { name: row.full_name },
                           )}
                           title={func.translate(
                              isEligible ? 'table.toggle.enabled_title' : 'table.toggle.disabled_title',
                           )}
                           disabled={isRowPending}
                           onClick={() => void func.handleToggleEligibility(row)}
                           className={cell.eligibility_switch({ checked: isEligible, pending: isRowPending })}
                        >
                           <span className={cell.eligibility_thumb({ checked: isEligible })} />
                        </button>
                     );
                  },
               },
               {
                  key: 'has_won',
                  header: func.translate('table.headers.has_won'),
                  render: (row) => {
                     const isAbsent = isAbsentForfeited(row.custom_metadata);
                     const variant = row.has_won ? 'winner' : isAbsent ? 'absent' : 'notWinner';
                     const labelKey = row.has_won
                        ? 'table.badges.winner'
                        : isAbsent
                          ? 'table.badges.absent'
                          : 'table.badges.no';

                     return <span className={cell.status_badge({ variant })}>{func.translate(labelKey)}</span>;
                  },
               },
               {
                  key: 'actions',
                  header: func.translate('table.headers.actions'),
                  align: 'right',
                  render: (row) => (
                     <RowActions
                        onEdit={() => func.handleEdit(row)}
                        onDelete={() => func.handleDelete(row)}
                     />
                  ),
               },
            ]}
            pagination={{
               page: param.page,
               pageSize: param.pageSize,
               onPageChange: func.handlePageChange,
               onPageSizeChange: func.handlePageSizeChange,
            }}
         />

         <Modal
            id={MODAL_ID.ATTENDANT_FORM}
            title={param.targetAttendant ? func.translate('modals.edit_title') : func.translate('modals.create_title')}
            description={
               param.targetAttendant
                  ? func.translate('modals.edit_description')
                  : func.translate('modals.create_description')
            }
            style={{ width: '42rem', bodyClass: 'p-0' }}
         >
            {(close) => (
               <AttendantForm
                  gameId={param.gameId}
                  attendant={param.targetAttendant}
                  onCancel={close}
                  onSuccess={() => {
                     close();
                     func.refreshAttendants();
                  }}
               />
            )}
         </Modal>

         <Modal
            id={MODAL_ID.IMPORT_CSV}
            title={func.translate('modals.import_title')}
            description={func.translate('modals.import_description')}
            style={{ width: '52rem', bodyClass: 'p-0' }}
         >
            {(close) => (
               <AttendantImport
                  gameId={param.gameId}
                  onCancel={close}
                  onSuccess={func.refreshAttendants}
               />
            )}
         </Modal>

         <Modal
            id={MODAL_ID.UPDATE_CSV}
            title={func.translate('modals.update_csv_title')}
            description={func.translate('modals.update_csv_description')}
            style={{ width: '52rem', bodyClass: 'p-0' }}
         >
            {(close) => (
               <AttendantUpdateCsv
                  gameId={param.gameId}
                  onCancel={close}
                  onSuccess={func.refreshAttendants}
               />
            )}
         </Modal>

         <Modal
            id={MODAL_ID.EXPORT_CSV}
            title={
               param.csvExportMode === 'winners'
                  ? func.translate('modals.export_winners_title')
                  : func.translate('modals.export_attendants_title')
            }
            description={
               param.csvExportMode === 'winners'
                  ? func.translate('modals.export_winners_description')
                  : func.translate('modals.export_attendants_description')
            }
            style={{ width: '54rem', bodyClass: 'p-0' }}
         >
            {(close) => (
               <CsvExportModal
                  key={param.csvExportMode}
                  gameId={param.gameId}
                  mode={param.csvExportMode}
                  onCancel={close}
               />
            )}
         </Modal>

         <ConfirmModal
            id={MODAL_ID.DELETE_ATTENDANT}
            isLoading={param.isDeleting}
            title={func.translate('modals.delete_title')}
            description={func.translate('modals.delete_description')}
            message={func.translate('modals.delete_message', {
               name: [param.targetAttendant?.salutation?.trim(), param.targetAttendant?.full_name]
                  .filter(Boolean)
                  .join(' '),
               ticket: param.targetAttendant?.ticket_code ?? '',
            })}
            cancelLabel={func.translate('actions.cancel')}
            confirmLabel={func.translate('actions.delete_confirm')}
            loadingLabel={func.translate('actions.deleting')}
            onConfirm={func.handleConfirmDelete}
         />

         <ConfirmModal
            id={MODAL_ID.SEND_ALL_EMAILS}
            isLoading={param.isSendingAllEmails}
            title={func.translate('modals.send_all_title')}
            description={func.translate('modals.send_all_description')}
            message={func.translate('modals.send_all_message')}
            cancelLabel={func.translate('actions.cancel')}
            confirmLabel={func.translate('actions.send_all_confirm')}
            loadingLabel={func.translate('actions.sending_all_emails')}
            onConfirm={func.handleConfirmSendAllEmails}
         />
      </>
   );
};
