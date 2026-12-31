'use client';

import { useRef } from 'react';
import { Activity, Gift, ImagePlus, RefreshCw, RotateCcw, User2Icon, Users } from 'lucide-react';

import { StatusBadge } from '@admin-web/components/status-badge';
import { AttendantsDatatable } from '@admin-web/features/game-lucky-draw/attendants-datatable';
import { GameResetModal } from '@admin-web/features/game-lucky-draw/game-reset-modal';
import { LiveCheckIn } from '@admin-web/features/game-lucky-draw/live-check-in';
import { PrizePanel } from '@admin-web/features/game-lucky-draw/prize-panel';
import { StaffPanel } from '@admin-web/features/game-lucky-draw/staff-panel';

import { useLogic } from './use-logic';
import { useStyle } from './use-style';

import type * as Types from './type';

export const GameLuckyDrawOverview: AdminWeb.Component<Types.Properties> = (properties) => {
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
   const { root, statistic } = useStyle;

   const isAttendantsTab = state.activeTab === 'ATTENDANTS';
   const isLiveCheckInTab = state.activeTab === 'LIVE_CHECK_IN';

   return (
      <div className={root.wrapper}>
         <div className={statistic.wrapper}>
            <h2 className={statistic.name}>{param.game.name}</h2>
            {param.game.status === 'LIVE' && (
               <StatusBadge
                  className={statistic.status}
                  status="ACTIVE"
               >
                  {param.game.status}
               </StatusBadge>
            )}
            <div className={statistic.prize}>
               <Gift
                  className={statistic.icon()}
                  size={16}
               />
               {func.translate('prize')}: <strong>{state.prizeCount}</strong>
            </div>
            <div className={statistic.staff}>
               <User2Icon
                  className={statistic.icon()}
                  size={16}
               />
               {func.translate('staff')}: <strong>{state.staffCount}</strong>
            </div>
            <div className={statistic.tools_group}>
               <button
                  type="button"
                  className={statistic.invitation_btn}
                  onClick={func.handleOpenInvitationEditor}
               >
                  <ImagePlus size={14} />
                  <span>{func.translate('invitation_template')}</span>
               </button>
               {param.canResetGame && (
                  <button
                     type="button"
                     disabled={state.loading}
                     className={statistic.reset_btn}
                     onClick={func.handleOpenResetModal}
                  >
                     <RotateCcw size={14} />
                     <span>{func.translate('reset_game')}</span>
                  </button>
               )}
               <button
                  type="button"
                  className={statistic.tool}
                  onClick={func.synchronizeData}
               >
                  <RefreshCw
                     className={statistic.icon({ loading: state.loading })}
                     size={16}
                  />
               </button>
            </div>
         </div>

         <div className={root.tabs_section}>
            <div
               role="tablist"
               className={root.tabs_bar}
            >
               <button
                  type="button"
                  role="tab"
                  aria-selected={isAttendantsTab}
                  onClick={() => func.handleSelectTab('ATTENDANTS')}
                  className={root.tab_btn({ active: isAttendantsTab })}
               >
                  <Users size={15} />
                  <span>{func.translate('tabs.attendants')}</span>
               </button>
               <button
                  type="button"
                  role="tab"
                  aria-selected={isLiveCheckInTab}
                  onClick={() => func.handleSelectTab('LIVE_CHECK_IN')}
                  className={root.tab_btn({ active: isLiveCheckInTab })}
               >
                  <Activity size={15} />
                  <span>{func.translate('tabs.live_check_in')}</span>
                  <span className={root.tab_live_dot({ connected: state.isLiveConnected })} />
                  <span className={root.tab_badge({ active: isLiveCheckInTab })}>
                     {state.liveCheckedInCount}/{state.liveTotalCount}
                  </span>
               </button>
            </div>

            <div className={root.tab_panel({ active: isAttendantsTab })}>
               <AttendantsDatatable
                  ref={attendantsRef}
                  key={`attendants-${param.game.id}`}
                  gameId={param.game.id}
                  isLoading={state.loading}
               />
            </div>

            <div className={root.tab_panel({ active: isLiveCheckInTab })}>
               <LiveCheckIn
                  ref={liveCheckInRef}
                  key={`live-check-in-${param.game.id}`}
                  gameId={param.game.id}
                  isActive={isLiveCheckInTab}
                  onStatsChange={func.handleLiveStatsChange}
               />
            </div>
         </div>

         <div className={root.panels_grid}>
            <PrizePanel
               ref={prizesRef}
               key={`prizes-${param.game.id}`}
               className={root.prize_col}
               gameId={param.game.id}
               isLoading={state.loading}
               onDataChange={func.fetchPrizes}
            />
            <StaffPanel
               ref={staffRef}
               key={`staff-${param.game.id}`}
               className={root.staff_col}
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
