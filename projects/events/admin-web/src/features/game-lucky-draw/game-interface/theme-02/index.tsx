'use client';

import { Maximize2, Minimize2 } from 'lucide-react';

import { SoldOutStamp } from '@admin-web/components/sold-out-stamp';
import { SlotReel01 } from '@admin-web/features/game-lucky-draw/game-interface/slot-reel-01';

import { useLogic } from './use-logic';
import { useStyle } from './use-style';

import type * as Types from './type';

export const LuckyDrawBoard: AdminWeb.Component<Types.Properties> = (properties) => {
   const { stageRef, param, func } = useLogic(properties);
   const {
      stageWrapper,
      fullscreenBtn,
      boardCanvas,
      winnersOverlay,
      winnersHeader,
      winnersHeaderLeft,
      winnersTitle,
      winnersSubtitle,
      winnersHeaderRight,
      winnersCountBadge,
      winnersCloseBtn,
      winnersBody,
      winnersEmpty,
      winnersList,
      winnerItem,
      winnerItemLeft,
      winnerIndex,
      winnerNameBlock,
      winnerNameText,
      winnerOrgText,
      winnerPhoneText,
      winnerTicketBadge,
      infoWrapper,
      winnerBanner,
      congratsLabel,
      displayNameHeading,
      companySubLabel,
      winnerMetaRow,
      reelContainer,
      prizeContainer,
      prizeImageWrapper,
      prizeImage,
      prizeTextBox,
      prizeTitle,
      prizeRemainingLabel,
   } = useStyle;

   return (
      <div
         ref={stageRef}
         className={stageWrapper()}
      >
         <button
            type="button"
            onClick={() => void func.handleToggleFullscreen()}
            title={
               param.isFullscreen
                  ? func.translate('exit_fullscreen_shortcut')
                  : func.translate('enter_fullscreen_shortcut')
            }
            className={fullscreenBtn()}
         >
            {param.isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
         </button>
         {param.showWinners && param.currentPrize && (
            <div className={winnersOverlay()}>
               <div className={winnersHeader()}>
                  <div className={winnersHeaderLeft()}>
                     <div className={winnersTitle()}>{func.translate('winners_title')}</div>
                     <div className={winnersSubtitle()}>{param.currentPrize.name}</div>
                  </div>
                  <div className={winnersHeaderRight()}>
                     <span className={winnersCountBadge()}>
                        {param.prizeWinners.length}/{param.currentPrize.totalQuantity}
                     </span>
                     <button
                        type="button"
                        onClick={func.handleCloseWinners}
                        title={func.translate('close_winners_shortcut')}
                        className={winnersCloseBtn()}
                     >
                        ×
                     </button>
                  </div>
               </div>

               <div className={winnersBody()}>
                  {param.prizeWinners.length === 0 ? (
                     <p className={winnersEmpty()}>{func.translate('no_winners')}</p>
                  ) : (
                     <ul className={winnersList()}>
                        {param.prizeWinners.map((w, idx) => {
                           const resolvedName = func.resolveEffectiveAttendeeName(w);
                           const resolvedPhone = w.representativePhone || w.phone;

                           return (
                              <li
                                 key={w.id}
                                 className={winnerItem()}
                              >
                                 <div className={winnerItemLeft()}>
                                    <span className={winnerIndex()}>#{idx + 1}</span>
                                    <div className={winnerNameBlock()}>
                                       <span className={winnerNameText()}>{resolvedName}</span>
                                       {w.companyName && <span className={winnerOrgText()}>{w.companyName}</span>}
                                       {resolvedPhone && <span className={winnerPhoneText()}>{resolvedPhone}</span>}
                                    </div>
                                 </div>
                                 <span className={winnerTicketBadge()}>{w.ticketCode}</span>
                              </li>
                           );
                        })}
                     </ul>
                  )}
               </div>
            </div>
         )}

         <div
            className={boardCanvas({ stretch: param.isStretch })}
            style={param.boardCanvasStyle}
         >
            <div className={infoWrapper()}>
               <div className={winnerBanner()}>
                  {!param.isSpinning && param.winningParticipant && (
                     <span className={congratsLabel()}>{func.translate('congrats')}</span>
                  )}
                  <h2 className={displayNameHeading()}>{param.displayName}</h2>
                  {!param.isSpinning && param.winningParticipant && (
                     <>
                        <span className={companySubLabel()}>
                           {func.translate('winner_company', {
                              company: param.winningParticipant.companyName || '—',
                           })}
                        </span>
                        <div className={winnerMetaRow()}>
                           <span>
                              {func.translate('winner_ticket', {
                                 ticket: param.winningParticipant.ticketCode,
                              })}
                           </span>
                           <span>•</span>
                           <span>
                              {func.translate('winner_phone', {
                                 phone: param.winnerDisplayPhone || '—',
                              })}
                           </span>
                        </div>
                     </>
                  )}
               </div>

               <div
                  className={reelContainer()}
                  style={{ backgroundImage: `url(${param.resultBar})` }}
               >
                  {param.winnerChars.map((char, index) => (
                     <SlotReel01
                        key={index}
                        targetChar={char}
                        isSpinning={param.isSpinning && index >= param.stoppedReels}
                     />
                  ))}
               </div>

               {param.currentPrize && (
                  <div className={prizeContainer()}>
                     {param.currentPrize.imageUrl ? (
                        <div className={prizeImageWrapper()}>
                           <img
                              src={param.currentPrize.imageUrl}
                              alt={param.currentPrize.name}
                              className={prizeImage({ exhausted: param.isPrizeSoldOut })}
                           />
                           {param.isPrizeSoldOut && <SoldOutStamp size="lg" />}
                        </div>
                     ) : (
                        <div />
                     )}
                     <div className={prizeTextBox()}>
                        <h1 className={prizeTitle()}>{param.currentPrize.name}</h1>
                        <span className={prizeRemainingLabel()}>
                           {param.prizeDone
                              ? func.translate('all_awarded')
                              : func.translate('remaining_count', {
                                   remaining: param.remaining,
                                   total: param.currentPrize.totalQuantity,
                                })}
                        </span>
                     </div>
                  </div>
               )}
            </div>
         </div>
      </div>
   );
};
