'use client';

import Link from 'next/link';
import {
   CalendarPlus,
   DoorOpen,
   Gamepad2,
   MailPlus,
   MapPin,
   MoreHorizontal,
   Pencil,
   Play,
   Plus,
   RefreshCw,
   RotateCcw,
   Trash2,
} from 'lucide-react';

import { ConfirmModal } from '@admin-web/components/confirm-modal';
import { Modal } from '@admin-web/components/modal';
import { CompanyInfoCard } from '@admin-web/features/company/info-card';
import { EventForm } from '@admin-web/features/event/event-form';
import { GameForm } from '@admin-web/features/event/game-form';
import { MODAL_ID } from '@admin-web/features/event/game-selector/constants';
import { GameLuckyDrawOverview } from '@admin-web/features/game-lucky-draw/overview';
import { InvitationTemplateEditor } from '@admin-web/features/invitation/template-editor';
import { ROUTE } from '@admin-web/routes/constants';

import { WORKSPACE_TABS } from './constants';
import { useLogic } from './use-logic';
import { useStyle } from './use-style';

import type * as Types from './type';

const nf = new Intl.NumberFormat('vi-VN');
const pf = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 });

export const EventGameOverview: AdminWeb.Component<Types.Properties> = (properties) => {
   const { moreMenuRef, gameOverviewRef, state, param, func } = useLogic(properties);
   const { root, page_header, stats, tabs, empty_panel } = useStyle;

   const checkedIn = state.metrics.checkedInCount;
   const totalGuests = state.metrics.totalGuestsCount;
   const remainingGuests = Math.max(0, totalGuests - checkedIn);
   const attendanceRate = totalGuests > 0 ? Math.min(100, (checkedIn / totalGuests) * 100) : 0;

   const tabCounts: Partial<Record<Types.WorkspaceTab, number>> = param.selectedGame
      ? {
           guests: totalGuests,
           prizes: state.metrics.prizeCount,
           staff: state.metrics.staffCount,
        }
      : {};

   const renderModals = () => (
      <>
         <Modal
            id={MODAL_ID.EVENT_FORM}
            title={
               param.targetEvent
                  ? func.translateSelector('modals.edit_event_title')
                  : func.translateSelector('modals.create_event_title')
            }
            description={
               param.targetEvent
                  ? func.translateSelector('modals.edit_event_description')
                  : func.translateSelector('modals.create_event_description')
            }
            style={{ width: '42rem', bodyClass: 'p-0' }}
         >
            {(close) => (
               <EventForm
                  companyId={param.company.id}
                  event={param.targetEvent}
                  onCancel={close}
                  onSuccess={(savedEvent) => {
                     close();
                     func.handleEventSaved(savedEvent);
                  }}
               />
            )}
         </Modal>

         <Modal
            id={MODAL_ID.GAME_FORM}
            title={
               param.targetGame
                  ? func.translateSelector('modals.edit_game_title')
                  : func.translateSelector('modals.create_game_title')
            }
            description={
               param.targetGame
                  ? func.translateSelector('modals.edit_game_description')
                  : func.translateSelector('modals.create_game_description')
            }
            style={{ width: '42rem', bodyClass: 'p-0' }}
         >
            {(close) => (
               <GameForm
                  events={param.events}
                  defaultEventId={param.selectedEvent?.id ?? ''}
                  game={param.targetGame}
                  onCancel={close}
                  onSuccess={(savedGame) => {
                     close();
                     func.handleGameSaved(savedGame);
                  }}
               />
            )}
         </Modal>

         <ConfirmModal
            id={MODAL_ID.DELETE_EVENT}
            isLoading={param.isDeletingEvent}
            title={func.translateSelector('modals.delete_event_title')}
            description={func.translateSelector('modals.delete_event_description')}
            message={func.translateSelector('modals.delete_event_message', {
               name: (param.targetEvent ?? param.selectedEvent)?.name ?? '',
            })}
            cancelLabel={func.translateSelector('actions.cancel')}
            confirmLabel={func.translateSelector('actions.delete_event_confirm')}
            loadingLabel={func.translateSelector('actions.deleting')}
            onConfirm={func.handleConfirmDeleteEvent}
         />

         <ConfirmModal
            id={MODAL_ID.DELETE_GAME}
            isLoading={param.isDeletingGame}
            title={func.translateSelector('modals.delete_game_title')}
            description={func.translateSelector('modals.delete_game_description')}
            message={func.translateSelector('modals.delete_game_message', {
               name: (param.targetGame ?? param.selectedGame)?.name ?? '',
            })}
            cancelLabel={func.translateSelector('actions.cancel')}
            confirmLabel={func.translateSelector('actions.delete_game_confirm')}
            loadingLabel={func.translateSelector('actions.deleting')}
            onConfirm={func.handleConfirmDeleteGame}
         />

         <Modal
            id={MODAL_ID.INVITATION_TEMPLATE_EDITOR}
            title={func.translateSelector('modals.invitation_editor_title')}
            description={func.translateSelector('modals.invitation_editor_description')}
            style={{ width: '90rem', bodyClass: 'p-0' }}
         >
            {(close) => (
               <InvitationTemplateEditor
                  companyId={param.company.id}
                  event={param.selectedEvent}
                  game={param.selectedGame}
                  games={
                     param.games.length > 0 ? param.games : param.events.flatMap((eventItem) => eventItem.games ?? [])
                  }
                  onClose={close}
               />
            )}
         </Modal>
      </>
   );

   // Empty company state: no event created yet
   if (!param.selectedEvent) {
      return (
         <div className={root.wrapper}>
            <section className={empty_panel.card}>
               <div className={empty_panel.body}>
                  <span className={empty_panel.icon}>
                     <CalendarPlus />
                  </span>
                  <div>
                     <h1 className={empty_panel.title}>
                        {func.translate('empty_company_title', { company: param.company.name })}
                     </h1>
                     <p className={empty_panel.desc}>{func.translate('empty_company_desc')}</p>
                  </div>
                  <button
                     type="button"
                     onClick={func.handleOpenCreateEvent}
                     className={page_header.primary_btn}
                  >
                     <Plus className="size-4" />
                     <span>{func.translate('actions.create_first_event')}</span>
                  </button>
               </div>
            </section>

            <CompanyInfoCard
               company={param.company}
               onCompanyChange={func.handleCompanyUpdated}
            />

            {renderModals()}
         </div>
      );
   }

   return (
      <div className={root.wrapper}>
         {/* 1. Page Header */}
         <div className={page_header.wrapper}>
            <div className={page_header.left}>
               <div className={page_header.title_row}>
                  <h1 className={page_header.title}>{param.selectedEvent.name}</h1>
                  <span className={page_header.event_status({ status: param.selectedEvent.status ?? 'UPCOMING' })}>
                     {param.selectedEvent.status === 'ONGOING' && (
                        <span
                           className="live-dot"
                           aria-hidden
                        />
                     )}
                     {func.translate(`event_statuses.${param.selectedEvent.status ?? 'UPCOMING'}`)}
                  </span>
               </div>

               <div className={page_header.meta_row}>
                  <span className={page_header.game_line}>
                     <Gamepad2
                        className="size-4 shrink-0"
                        aria-hidden
                     />
                     {param.selectedGame ? (
                        <>
                           <span>{func.translate('game_prefix')}:</span>
                           <span className={page_header.game_name}>{param.selectedGame.name}</span>
                           <span className={page_header.game_status({ status: param.selectedGame.status ?? 'READY' })}>
                              {func.translate(`game_statuses.${param.selectedGame.status ?? 'READY'}`)}
                           </span>
                        </>
                     ) : (
                        <span>{func.translate('no_game_subtitle')}</span>
                     )}
                  </span>

                  {param.selectedEvent.location_name && (
                     <span className="inline-flex items-center gap-1">
                        <MapPin
                           className="size-3.5 shrink-0"
                           aria-hidden
                        />
                        <span className="truncate max-w-64">{param.selectedEvent.location_name}</span>
                     </span>
                  )}
               </div>
            </div>

            <div className={page_header.actions}>
               {/* <Link
                  href={ROUTE.GUARD.HOME}
                  className={page_header.primary_btn}
               >
                  <DoorOpen className="size-4" />
                  <span>{func.translate('actions.open_checkin_gate')}</span>
               </Link>

               {param.selectedGame && (
                  <Link
                     href={ROUTE.OPERATOR.GAME(param.selectedGame.id)}
                     className={page_header.outline_btn}
                  >
                     <Play className="size-3.5" />
                     <span>{func.translate('actions.open_game_stage')}</span>
                  </Link>
               )} */}

               <button
                  type="button"
                  onClick={func.handleOpenInvitationEditor}
                  className={page_header.outline_btn}
               >
                  <MailPlus className="size-4" />
                  <span>{func.translate('actions.design_invitation')}</span>
               </button>

               {param.selectedGame && (
                  <button
                     type="button"
                     title={func.translate('actions.refresh')}
                     aria-label={func.translate('actions.refresh')}
                     disabled={state.metrics.isSyncing}
                     onClick={func.handleRefreshWorkspace}
                     className={page_header.icon_btn}
                  >
                     <RefreshCw className={`size-4 ${state.metrics.isSyncing ? 'animate-spin' : ''}`} />
                  </button>
               )}

               {/* More Actions Dropdown */}
               <div
                  ref={moreMenuRef}
                  className={page_header.more_wrapper}
               >
                  <button
                     type="button"
                     aria-label={func.translate('actions.more_actions')}
                     aria-expanded={state.isMoreMenuOpen}
                     onClick={() => func.setState({ isMoreMenuOpen: !state.isMoreMenuOpen })}
                     className={page_header.icon_btn}
                  >
                     <MoreHorizontal className="size-4" />
                  </button>

                  {state.isMoreMenuOpen && (
                     <div
                        role="menu"
                        className={page_header.dropdown}
                     >
                        <div className={page_header.dropdown_label}>{func.translate('menu.event_section')}</div>
                        <button
                           type="button"
                           role="menuitem"
                           onClick={func.handleOpenCreateEvent}
                           className={page_header.dropdown_item}
                        >
                           <Plus className="size-4 text-muted-foreground" />
                           <span>{func.translate('menu.create_event')}</span>
                        </button>
                        <button
                           type="button"
                           role="menuitem"
                           onClick={func.handleOpenEditEvent}
                           className={page_header.dropdown_item}
                        >
                           <Pencil className="size-4 text-muted-foreground" />
                           <span>{func.translate('menu.edit_event')}</span>
                        </button>

                        <div className={page_header.dropdown_sep} />
                        <div className={page_header.dropdown_label}>{func.translate('menu.game_section')}</div>
                        <button
                           type="button"
                           role="menuitem"
                           onClick={func.handleOpenCreateGame}
                           className={page_header.dropdown_item}
                        >
                           <Plus className="size-4 text-muted-foreground" />
                           <span>{func.translate('menu.create_game')}</span>
                        </button>
                        {param.selectedGame && (
                           <button
                              type="button"
                              role="menuitem"
                              onClick={func.handleOpenEditGame}
                              className={page_header.dropdown_item}
                           >
                              <Pencil className="size-4 text-muted-foreground" />
                              <span>{func.translate('menu.edit_game')}</span>
                           </button>
                        )}

                        <div className={page_header.dropdown_sep} />
                        <div className={page_header.dropdown_label}>{func.translate('menu.danger_section')}</div>
                        {param.selectedGame && param.canResetGame && (
                           <button
                              type="button"
                              role="menuitem"
                              onClick={func.handleOpenResetGame}
                              className={page_header.dropdown_danger}
                           >
                              <RotateCcw className="size-4" />
                              <span>{func.translate('menu.reset_game')}</span>
                           </button>
                        )}
                        {param.selectedGame && (
                           <button
                              type="button"
                              role="menuitem"
                              onClick={func.handleOpenDeleteGame}
                              className={page_header.dropdown_danger}
                           >
                              <Trash2 className="size-4" />
                              <span>{func.translate('menu.delete_game')}</span>
                           </button>
                        )}
                        <button
                           type="button"
                           role="menuitem"
                           onClick={func.handleOpenDeleteEvent}
                           className={page_header.dropdown_danger}
                        >
                           <Trash2 className="size-4" />
                           <span>{func.translate('menu.delete_event')}</span>
                        </button>
                     </div>
                  )}
               </div>
            </div>
         </div>

         {/* 2. KPI Stat Cards */}
         {param.selectedGame && (
            <div className={stats.grid}>
               <div className={stats.card}>
                  <p className={stats.label}>{func.translate('stats.checked_in')}</p>
                  <p className={stats.value({ accent: true })}>{nf.format(checkedIn)}</p>
               </div>
               <div className={stats.card}>
                  <p className={stats.label}>{func.translate('stats.not_checked_in')}</p>
                  <p className={stats.value()}>{nf.format(remainingGuests)}</p>
               </div>
               <div className={stats.card}>
                  <p className={stats.label}>{func.translate('stats.total_guests')}</p>
                  <p className={stats.value()}>{nf.format(totalGuests)}</p>
               </div>
               <div className={stats.card}>
                  <p className={stats.label}>{func.translate('stats.attendance_rate')}</p>
                  <p className={stats.value()}>{pf.format(attendanceRate)}%</p>
                  <div
                     role="progressbar"
                     aria-label={func.translate('stats.attendance_rate')}
                     aria-valuemin={0}
                     aria-valuemax={100}
                     aria-valuenow={Math.round(attendanceRate)}
                     className={stats.progress_track}
                  >
                     <div
                        className={stats.progress_fill}
                        style={{ width: `${attendanceRate}%` }}
                     />
                  </div>
               </div>
            </div>
         )}

         {/* 3. Five-Tab Navigation */}
         <nav
            aria-label={func.translate('tabs_aria_label')}
            className={tabs.nav}
         >
            {WORKSPACE_TABS.map((tabItem) => {
               const active = state.activeTab === tabItem.id;
               const count = tabCounts[tabItem.id];

               return (
                  <button
                     key={tabItem.id}
                     type="button"
                     aria-current={active ? 'page' : undefined}
                     onClick={() => func.handleSelectTab(tabItem.id)}
                     className={tabs.button({ active })}
                  >
                     <span>{func.translate(tabItem.labelKey)}</span>
                     {count !== undefined && <span className={tabs.count({ active })}>{nf.format(count)}</span>}
                  </button>
               );
            })}
         </nav>

         {/* 4. Tab Body */}
         {state.activeTab === 'company' ? (
            <CompanyInfoCard
               company={param.company}
               onCompanyChange={func.handleCompanyUpdated}
            />
         ) : !param.selectedGame ? (
            <section className={empty_panel.card}>
               <div className={empty_panel.body}>
                  <span className={empty_panel.icon}>
                     <Gamepad2 />
                  </span>
                  <div>
                     <h2 className={empty_panel.title}>{func.translate('empty_game_title')}</h2>
                     <p className={empty_panel.desc}>{func.translate('empty_game_desc')}</p>
                  </div>
                  <button
                     type="button"
                     onClick={func.handleOpenCreateGame}
                     className={page_header.primary_btn}
                  >
                     <Plus className="size-4" />
                     <span>{func.translate('actions.create_first_game')}</span>
                  </button>
               </div>
            </section>
         ) : (
            param.selectedGame.game_type === 'LUCKY_DRAW' && (
               <GameLuckyDrawOverview
                  ref={gameOverviewRef}
                  key={`game-overview-${param.selectedGame.id}`}
                  game={param.selectedGame}
                  activeTab={state.activeTab}
                  onSelectTab={func.handleSelectTab}
                  onMetricsChange={func.handleMetricsChange}
                  onGameChange={func.handleGameSaved}
                  role={param.role}
                  isSuperAdmin={param.isSuperAdmin}
               />
            )
         )}

         {renderModals()}
      </div>
   );
};
