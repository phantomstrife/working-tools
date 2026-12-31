'use client';

import { useRef } from 'react';
import { ArrowRight, Gift, Plus, Users } from 'lucide-react';

import { AttendantsDatatable } from '@admin-web/features/game-lucky-draw/attendants-datatable';
import { GameResetModal } from '@admin-web/features/game-lucky-draw/game-reset-modal';
import { LiveCheckIn } from '@admin-web/features/game-lucky-draw/live-check-in';
import { PrizePanel } from '@admin-web/features/game-lucky-draw/prize-panel';
import { StaffPanel } from '@admin-web/features/game-lucky-draw/staff-panel';

import { useLogic } from './use-logic';
import { useStyle } from './use-style';

import type * as Types from './type';

export const GameLuckyDrawOverview: AdminWeb.Component<Types.Properties> = (properties) => {
   const { activeTab, onSelectTab, onGameChange } = properties;

   const attendantsRef = useRef<Types.AttendantsDatatableHandle>(null);
   const liveCheckInRef = useRef<Types.LiveCheckInHandle>(null);
   const prizesRef = useRef<Types.PrizePanelHandle>(null);
   const staffRef = useRef<Types.StaffPanelHandle>(null);

   const { state, param, func } = useLogic(properties, {
      attendants: attendantsRef,
      liveCheckIn: liveCheckInRef,
      prizes: prizesRef,
      staff: staffRef,
   });
   const { root, summary_panel } = useStyle;

   const isOverviewTab = activeTab === 'overview';
   const isGuestsTab = activeTab === 'guests';
   const isPrizesTab = activeTab === 'prizes';
   const isStaffTab = activeTab === 'staff';

   return (
      <div className={root.wrapper}>
         {/* Tab 1: Overview (Live Check-in 2fr + PrizesSummary & StaffSummary 1fr) */}
         <div className={root.tab_panel({ active: isOverviewTab })}>
            <div className={root.overview_grid}>
               <LiveCheckIn
                  ref={liveCheckInRef}
                  key={`live-check-in-${param.game.id}`}
                  gameId={param.game.id}
                  gameConfig={param.game.config}
                  canManageCheckInMode={param.canResetGame}
                  onGameChange={onGameChange}
                  hideStats
                  isActive={isOverviewTab}
                  onStatsChange={func.handleLiveStatsChange}
               />

               <div className={root.right_stack}>
                  {/* Prizes Summary Card */}
                  <section className={summary_panel.card}>
                     <div className={summary_panel.header}>
                        <h2 className={summary_panel.title}>
                           {func.translate('summary.prizes_title')}
                           <span className={summary_panel.count}>{state.prizeCount}</span>
                        </h2>
                        <button
                           type="button"
                           onClick={() => onSelectTab('prizes')}
                           className={summary_panel.view_all_btn}
                        >
                           <span>{func.translate('summary.view_all')}</span>
                           <ArrowRight className="size-3.5" />
                        </button>
                     </div>

                     {state.prizes.length === 0 ? (
                        <div className={summary_panel.empty}>
                           <span className={summary_panel.empty_icon}>
                              <Gift />
                           </span>
                           <div>
                              <p className={summary_panel.empty_title}>
                                 {func.translate('summary.prizes_empty_title')}
                              </p>
                              <p className={summary_panel.empty_desc}>
                                 {func.translate('summary.prizes_empty_desc')}
                              </p>
                           </div>
                           <button
                              type="button"
                              onClick={func.handleCreatePrizeFromSummary}
                              className={summary_panel.create_btn}
                           >
                              <Plus className="size-3.5" />
                              <span>{func.translate('summary.create_prize')}</span>
                           </button>
                        </div>
                     ) : (
                        <>
                           <ul className={summary_panel.list}>
                              {state.prizes.slice(0, 6).map((prize) => (
                                 <li
                                    key={prize.id}
                                    className={summary_panel.prize_item}
                                 >
                                    <div className={summary_panel.prize_left}>
                                       <span className={summary_panel.prize_thumb}>
                                          {prize.image_url ? (
                                             <img
                                                src={prize.image_url}
                                                alt={prize.name}
                                                className="size-full object-cover"
                                             />
                                          ) : (
                                             <Gift className="size-4" />
                                          )}
                                       </span>
                                       <div className="min-w-0">
                                          <p className={summary_panel.prize_name}>{prize.name}</p>
                                          <p className={summary_panel.prize_rank}>
                                             {func.translate('summary.tier_prefix', { tier: prize.tier_order })}
                                          </p>
                                       </div>
                                    </div>
                                    <span className={summary_panel.prize_qty}>
                                       {prize.remaining_quantity}/{prize.total_quantity}
                                    </span>
                                 </li>
                              ))}
                           </ul>
                           {state.prizes.length > 6 && (
                              <p className={summary_panel.more_footer}>
                                 {func.translate('summary.more_items', { count: state.prizes.length - 6 })}
                              </p>
                           )}
                        </>
                     )}
                  </section>

                  {/* Staff Summary Card */}
                  <section className={summary_panel.card}>
                     <div className={summary_panel.header}>
                        <h2 className={summary_panel.title}>
                           {func.translate('summary.staff_title')}
                           <span className={summary_panel.count}>{state.staffCount}</span>
                        </h2>
                        <button
                           type="button"
                           onClick={() => onSelectTab('staff')}
                           className={summary_panel.view_all_btn}
                        >
                           <span>{func.translate('summary.view_all')}</span>
                           <ArrowRight className="size-3.5" />
                        </button>
                     </div>

                     {state.staffPreview.length === 0 ? (
                        <div className={summary_panel.empty}>
                           <span className={summary_panel.empty_icon}>
                              <Users />
                           </span>
                           <div>
                              <p className={summary_panel.empty_title}>
                                 {func.translate('summary.staff_empty_title')}
                              </p>
                              <p className={summary_panel.empty_desc}>
                                 {func.translate('summary.staff_empty_desc')}
                              </p>
                           </div>
                           <button
                              type="button"
                              onClick={func.handleAssignStaffFromSummary}
                              className={summary_panel.create_btn}
                           >
                              <Plus className="size-3.5" />
                              <span>{func.translate('summary.assign_staff')}</span>
                           </button>
                        </div>
                     ) : (
                        <>
                           <ul className={summary_panel.list}>
                              {state.staffPreview.slice(0, 6).map((member) => {
                                 const initials = (member.full_name?.trim() || member.email || 'NV')
                                    .slice(0, 2)
                                    .toUpperCase();

                                 return (
                                    <li
                                       key={member.id}
                                       className={summary_panel.staff_item}
                                    >
                                       <span
                                          className={summary_panel.staff_initials}
                                          aria-hidden
                                       >
                                          {initials}
                                       </span>
                                       <div className={summary_panel.staff_info}>
                                          <p className={summary_panel.staff_name}>{member.full_name}</p>
                                          <p className={summary_panel.staff_email}>{member.email}</p>
                                       </div>
                                       <span className={summary_panel.role_pill({ role: member.role })}>
                                          {func.translateStaff(`table.roles.${member.role}`)}
                                       </span>
                                    </li>
                                 );
                              })}
                           </ul>
                           {state.staffCount > 6 && (
                              <p className={summary_panel.more_footer}>
                                 {func.translate('summary.more_staff', { count: state.staffCount - 6 })}
                              </p>
                           )}
                        </>
                     )}
                  </section>
               </div>
            </div>
         </div>

         {/* Tab 2: Guests (Full AttendantsDatatable with Dynamic Column Visibility) */}
         <div className={root.tab_panel({ active: isGuestsTab })}>
            <AttendantsDatatable
               ref={attendantsRef}
               key={`attendants-${param.game.id}`}
               gameId={param.game.id}
               isLoading={state.loading}
            />
         </div>

         {/* Tab 3: Prizes */}
         <div className={root.tab_panel({ active: isPrizesTab })}>
            <PrizePanel
               ref={prizesRef}
               key={`prizes-${param.game.id}`}
               gameId={param.game.id}
               isLoading={state.loading}
               onDataChange={func.fetchPrizes}
            />
         </div>

         {/* Tab 4: Staff */}
         <div className={root.tab_panel({ active: isStaffTab })}>
            <StaffPanel
               ref={staffRef}
               key={`staff-${param.game.id}`}
               gameId={param.game.id}
               isLoading={state.loading}
               onDataChange={func.fetchStaffs}
            />
         </div>

         {param.canResetGame && (
            <GameResetModal
               game={param.game}
               role={param.role}
               onSuccess={func.synchronizeData}
            />
         )}
      </div>
   );
};
