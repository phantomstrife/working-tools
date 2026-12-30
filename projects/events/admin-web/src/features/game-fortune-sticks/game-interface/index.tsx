'use client';

import type { CSSProperties } from 'react';
import {
   ChevronLeft,
   ChevronRight,
   Eye,
   EyeOff,
   Maximize2,
   Minimize2,
   Palette,
   RotateCcw,
   Sparkles,
   Trophy,
   Upload,
   Volume2,
   VolumeX,
   X,
} from 'lucide-react';

import { useLogic } from './use-logic';
import { useStyle } from './use-style';

import type * as Types from './type';

export const GameFortuneSticksInterface: AdminWeb.Component<Types.Properties> = (properties) => {
   const { className } = properties;

   const {
      stageRef,
      canvas3dRef,
      stickFileInputRef,
      boxModelFileInputRef,
      boxFrontFileInputRef,
      boxEmblemFileInputRef,
      bgFileInputRef,
      state,
      param,
      func,
   } = useLogic(properties);

   const { root, header, corner_toolbar, box_stage, hud, reveal, drawer } = useStyle;

   return (
      <div
         ref={stageRef}
         className={root.stage({ className })}
      >
         {state.visual.backgroundImageUrl && (
            <img
               src={state.visual.backgroundImageUrl}
               alt=""
               aria-hidden="true"
               className={root.custom_bg}
            />
         )}

         <div
            aria-hidden="true"
            className={root.ambient_pattern}
         />
         <div
            aria-hidden="true"
            className={root.spotlight_halo({ active: state.phase !== 'IDLE' })}
         />

         {/* Top Stage Header: Active Prize & Live Status */}
         <header className={header.wrapper}>
            {param.currentPrize && (
               <>
                  <div className={header.prize_row}>
                     <Trophy size={14} />
                     <span className={header.prize_badge_text}>
                        {param.currentPrize.remainingQuantity > 0
                           ? func.translate('prize_remaining', {
                                remaining: param.currentPrize.remainingQuantity,
                                total: param.currentPrize.totalQuantity,
                             })
                           : func.translate('prize_exhausted')}
                     </span>
                  </div>
                  <h1 className={header.prize_heading}>{param.currentPrize.name}</h1>
               </>
            )}
            <p className={header.status_pill}>{param.statusMessage}</p>
         </header>

         {/* Top-Right Quick Stage Utility Buttons */}
         <div className={corner_toolbar.wrapper}>
            <button
               type="button"
               onClick={func.handleResetCamera}
               title={func.translate('controls.reset_camera_tooltip')}
               className={corner_toolbar.icon_btn({ active: false })}
            >
               <RotateCcw size={16} />
            </button>

            <button
               type="button"
               onClick={() => func.setState(!state.showWinnersDrawer, 'showWinnersDrawer')}
               title={func.translate('controls.winners_tooltip')}
               className={corner_toolbar.icon_btn({ active: state.showWinnersDrawer })}
            >
               <Trophy size={16} />
            </button>

            <button
               type="button"
               onClick={() => func.setState(!state.showCustomizerDrawer, 'showCustomizerDrawer')}
               title={func.translate('controls.customize_tooltip')}
               className={corner_toolbar.icon_btn({ active: state.showCustomizerDrawer })}
            >
               <Palette size={16} />
            </button>

            <button
               type="button"
               onClick={func.handleToggleMute}
               title={
                  state.isMuted
                     ? func.translate('controls.sound_off_tooltip')
                     : func.translate('controls.sound_on_tooltip')
               }
               className={corner_toolbar.icon_btn({ active: false })}
            >
               {state.isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
            </button>

            <button
               type="button"
               onClick={() => func.setState(!state.hideHud, 'hideHud')}
               title={
                  state.hideHud
                     ? func.translate('controls.show_hud_tooltip')
                     : func.translate('controls.hide_hud_tooltip')
               }
               className={corner_toolbar.icon_btn({ active: state.hideHud })}
            >
               {state.hideHud ? <Eye size={16} /> : <EyeOff size={16} />}
            </button>

            <button
               type="button"
               onClick={() => void func.handleToggleFullscreen()}
               title={
                  state.isFullscreen
                     ? func.translate('controls.fullscreen_exit_tooltip')
                     : func.translate('controls.fullscreen_enter_tooltip')
               }
               className={corner_toolbar.icon_btn({ active: false })}
            >
               {state.isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            </button>
         </div>

         {/* Centerpiece: Real-Time Three.js WebGL 3D Fortune Stick Jar & 3D Bamboo Sticks */}
         <main className={box_stage.center_wrapper}>
            <div className={box_stage.canvas_viewport}>
               <canvas
                  ref={canvas3dRef}
                  onDoubleClick={func.handleResetCamera}
                  className={box_stage.canvas_3d}
               />
            </div>

            <div className={box_stage.pool_pill_anchor}>
               <span className={box_stage.pool_pill}>{param.poolBadgeText}</span>
            </div>
         </main>

         {/* Bottom Operator Control Bar */}
         {state.hideHud ? (
            <button
               type="button"
               onClick={() => func.setState(false, 'hideHud')}
               className={corner_toolbar.restore_hud_btn}
            >
               <Eye size={14} />
               <span>{func.translate('controls.show_hud_tooltip')}</span>
            </button>
         ) : (
            <section className={hud.wrapper}>
               <div className={hud.main_row}>
                  <div className={hud.controls_group}>
                     {/* Prize Selector */}
                     {param.activePrizes.length > 0 && (
                        <div className={hud.field_box}>
                           <span className={hud.field_label}>{func.translate('controls.prize_label')}:</span>
                           <select
                              value={param.resolvedPrizeIndex >= 0 ? String(param.resolvedPrizeIndex) : 'NONE'}
                              disabled={state.phase !== 'IDLE'}
                              onChange={func.handlePrizeSelectChange}
                              className={hud.prize_select}
                           >
                              {param.activePrizes.map((prize, idx) => (
                                 <option
                                    key={prize.id}
                                    value={String(idx)}
                                 >
                                    #{prize.tierOrder} {prize.name} ({prize.remainingQuantity}/{prize.totalQuantity})
                                 </option>
                              ))}
                              <option value="NONE">{func.translate('controls.no_prize')}</option>
                           </select>
                        </div>
                     )}

                     {/* Single Custom Numeric Input for Draw Count */}
                     <div className={hud.field_box}>
                        <label
                           htmlFor="fortune-draw-count-input"
                           className={hud.field_label}
                        >
                           {func.translate('controls.draw_count_label')}:
                        </label>
                        <input
                           id="fortune-draw-count-input"
                           type="number"
                           min={1}
                           max={Math.max(1, param.maxDrawable)}
                           disabled={state.phase !== 'IDLE' || param.maxDrawable <= 0}
                           value={state.drawCountInput}
                           onChange={func.handleDrawCountChange}
                           onBlur={func.handleDrawCountBlur}
                           className={hud.count_input}
                        />
                        <span className={hud.max_hint}>
                           ({func.translate('controls.draw_count_max_hint', { max: param.maxDrawable })})
                        </span>
                     </div>

                     {/* Auto vs Manual Shake Mode */}
                     <div className={hud.mode_group}>
                        <button
                           type="button"
                           disabled={state.phase !== 'IDLE'}
                           onClick={() => func.handleSetShakeMode('auto')}
                           className={hud.mode_btn({
                              active: state.shakeMode === 'auto',
                              disabled: state.phase !== 'IDLE',
                           })}
                        >
                           {func.translate('controls.mode_auto')}
                        </button>
                        <button
                           type="button"
                           disabled={state.phase !== 'IDLE'}
                           onClick={() => func.handleSetShakeMode('manual')}
                           className={hud.mode_btn({
                              active: state.shakeMode === 'manual',
                              disabled: state.phase !== 'IDLE',
                           })}
                        >
                           {func.translate('controls.mode_manual')}
                        </button>
                     </div>
                  </div>

                  {/* Primary Draw / Release Button */}
                  <button
                     type="button"
                     disabled={param.isPrimaryDisabled}
                     onClick={func.handlePrimaryAction}
                     className={hud.primary_btn({
                        intent: param.isManualReadyToRelease ? 'release' : 'draw',
                        disabled: param.isPrimaryDisabled,
                     })}
                  >
                     <Sparkles size={18} />
                     <span>{param.primaryButtonLabel}</span>
                  </button>
               </div>

               <div className={hud.shortcuts_row}>{func.translate('controls.shortcuts_hint')}</div>
            </section>
         )}

         {/* Winning Fortune Tickets Reveal Overlay */}
         {state.phase === 'REVEALED' && state.currentBatchWinners.length > 0 && (
            <div className={reveal.backdrop}>
               <div className={reveal.header}>
                  <span className={reveal.badge}>{func.translate('reveal.banner_badge')}</span>
                  <h2 className={reveal.title}>
                     {state.currentBatchWinners.length === 1
                        ? func.translate('reveal.banner_title_single')
                        : func.translate('reveal.banner_title_multi', {
                             count: state.currentBatchWinners.length,
                          })}
                  </h2>
                  {param.currentPrize && <p className={reveal.prize_sub}>{param.currentPrize.name}</p>}
               </div>

               <div className={reveal.grid({ cols: param.gridLayoutVariant })}>
                  {param.visibleTicketCards.map((card, idx) => {
                     const cardStyle = {
                        '--card-delay': `${idx * 45}ms`,
                     } as CSSProperties;

                     return (
                        <article
                           key={card.id}
                           style={cardStyle}
                           className={reveal.card}
                        >
                           <div className={reveal.ribbon}>
                              <span className={reveal.ribbon_tag}>{func.translate('reveal.ticket_fortune_tag')}</span>
                              <span className={reveal.ribbon_order}>#{card.orderNumber}</span>
                           </div>

                           <div className={reveal.body({ density: param.ticketDensity })}>
                              {state.visual.stickImageUrl && state.visual.applyStickImageToTicket && (
                                 <img
                                    src={state.visual.stickImageUrl}
                                    alt=""
                                    className={reveal.thumb({ compact: param.ticketDensity === 'compact' })}
                                 />
                              )}

                              <span className={reveal.code({ density: param.ticketDensity })}>{card.ticketCode}</span>
                              <h3 className={reveal.name({ density: param.ticketDensity })}>{card.displayName}</h3>

                              {card.subtitle && <p className={reveal.subtitle}>{card.subtitle}</p>}
                              {card.phone && <p className={reveal.subtitle}>{card.phone}</p>}
                           </div>
                        </article>
                     );
                  })}
               </div>

               <div className={reveal.footer}>
                  {param.totalRevealPages > 1 && (
                     <div className={reveal.pager_group}>
                        <button
                           type="button"
                           disabled={param.safeRevealPage <= 0}
                           onClick={() => func.setState(Math.max(0, param.safeRevealPage - 1), 'revealPage')}
                           className={reveal.pager_btn}
                        >
                           <ChevronLeft size={14} />
                           <span>{func.translate('reveal.prev_page')}</span>
                        </button>

                        <span className={reveal.pager_text}>
                           {func.translate('reveal.page_indicator', {
                              current: param.safeRevealPage + 1,
                              total: param.totalRevealPages,
                              shown: param.visibleTicketCards.length,
                              count: state.currentBatchWinners.length,
                           })}
                        </span>

                        <button
                           type="button"
                           disabled={param.safeRevealPage >= param.totalRevealPages - 1}
                           onClick={() =>
                              func.setState(
                                 Math.min(param.totalRevealPages - 1, param.safeRevealPage + 1),
                                 'revealPage',
                              )
                           }
                           className={reveal.pager_btn}
                        >
                           <span>{func.translate('reveal.next_page')}</span>
                           <ChevronRight size={14} />
                        </button>
                     </div>
                  )}

                  <button
                     type="button"
                     onClick={func.handleCloseReveal}
                     className={reveal.close_btn}
                  >
                     <Sparkles size={16} />
                     <span>{func.translate('reveal.close_btn')}</span>
                  </button>

                  <p className={reveal.hint}>{func.translate('reveal.close_shortcut_hint')}</p>
               </div>
            </div>
         )}

         {/* Left Drawer: Winners History Ledger */}
         {state.showWinnersDrawer && (
            <aside className={drawer.panel_left}>
               <div className={drawer.header}>
                  <div className={drawer.header_info}>
                     <span className={drawer.title}>{func.translate('winners.title')}</span>
                     <span className={drawer.subtitle}>
                        {func.translate('winners.all_prizes_filter', { count: state.winnersLedger.length })}
                     </span>
                  </div>
                  <button
                     type="button"
                     onClick={() => func.setState(false, 'showWinnersDrawer')}
                     title={func.translate('winners.close_tooltip')}
                     className={drawer.close_btn}
                  >
                     <X size={16} />
                  </button>
               </div>

               <div className={drawer.body}>
                  {param.activePrizes.length > 0 && (
                     <select
                        value={state.winnersPrizeFilter}
                        onChange={(event) => func.setState(event.target.value, 'winnersPrizeFilter')}
                        className={drawer.select_input}
                     >
                        <option value="ALL">
                           {func.translate('winners.all_prizes_filter', { count: state.winnersLedger.length })}
                        </option>
                        {param.activePrizes.map((prize) => (
                           <option
                              key={prize.id}
                              value={prize.id}
                           >
                              {prize.name}
                           </option>
                        ))}
                     </select>
                  )}

                  {param.filteredLedgerWinners.length === 0 ? (
                     <p className={drawer.empty_text}>{func.translate('winners.empty')}</p>
                  ) : (
                     <ul className={drawer.winners_list}>
                        {param.filteredLedgerWinners.map((winner, idx) => (
                           <li
                              key={winner.id}
                              className={drawer.winner_row}
                           >
                              <div className={drawer.winner_left}>
                                 <span className={drawer.winner_idx}>#{idx + 1}</span>
                                 <div className={drawer.winner_info}>
                                    <span className={drawer.winner_name}>
                                       {func.resolveEffectiveAttendeeName(winner)}
                                    </span>
                                    {(winner.prizeName || winner.companyName) && (
                                       <span className={drawer.winner_meta}>
                                          {[winner.prizeName, winner.companyName].filter(Boolean).join(' • ')}
                                       </span>
                                    )}
                                 </div>
                              </div>
                              <span className={drawer.winner_code}>{winner.ticketCode}</span>
                           </li>
                        ))}
                     </ul>
                  )}
               </div>
            </aside>
         )}

         {/* Right Drawer: Stick Artwork, Polymorphic Box Shape & Stage Customizer */}
         {state.showCustomizerDrawer && (
            <aside className={drawer.panel_right}>
               <div className={drawer.header}>
                  <div className={drawer.header_info}>
                     <span className={drawer.title}>{func.translate('customizer.title')}</span>
                     <span className={drawer.subtitle}>{func.translate('customizer.subtitle')}</span>
                  </div>
                  <button
                     type="button"
                     onClick={() => func.setState(false, 'showCustomizerDrawer')}
                     title={func.translate('customizer.close_tooltip')}
                     className={drawer.close_btn}
                  >
                     <X size={16} />
                  </button>
               </div>

               <div className={drawer.body}>
                  {/* 1. Custom Stick Artwork */}
                  <div className={drawer.section}>
                     <span className={drawer.section_title}>{func.translate('customizer.section_stick')}</span>
                     <input
                        type="text"
                        value={state.visual.stickImageUrl ?? ''}
                        placeholder={func.translate('customizer.stick_url_placeholder')}
                        onChange={(event) => func.updateVisual({ stickImageUrl: event.target.value.trim() || null })}
                        className={drawer.text_input}
                     />

                     <input
                        ref={stickFileInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/svg+xml"
                        onChange={func.handleStickFileUpload}
                        className={drawer.hidden_file}
                     />

                     <div className={drawer.btn_row}>
                        <button
                           type="button"
                           onClick={() => stickFileInputRef.current?.click()}
                           className={drawer.chip_btn({ active: false })}
                        >
                           <Upload size={13} />
                           <span>{func.translate('customizer.upload_stick_btn')}</span>
                        </button>

                        {state.visual.stickImageUrl && (
                           <button
                              type="button"
                              onClick={() => func.updateVisual({ stickImageUrl: null })}
                              className={drawer.danger_btn}
                           >
                              <RotateCcw size={13} />
                              <span>{func.translate('customizer.reset_stick_btn')}</span>
                           </button>
                        )}
                     </div>

                     <div className={drawer.btn_row}>
                        <button
                           type="button"
                           onClick={() => func.updateVisual({ stickImageFit: 'cover' })}
                           className={drawer.chip_btn({ active: state.visual.stickImageFit === 'cover' })}
                        >
                           {func.translate('customizer.stick_fit_cover')}
                        </button>
                        <button
                           type="button"
                           onClick={() => func.updateVisual({ stickImageFit: 'emblem' })}
                           className={drawer.chip_btn({ active: state.visual.stickImageFit === 'emblem' })}
                        >
                           {func.translate('customizer.stick_fit_emblem')}
                        </button>
                     </div>

                     <label className={drawer.checkbox_row}>
                        <input
                           type="checkbox"
                           checked={state.visual.applyStickImageToTicket}
                           onChange={(event) => func.updateVisual({ applyStickImageToTicket: event.target.checked })}
                        />
                        <span>{func.translate('customizer.stick_apply_ticket')}</span>
                     </label>
                  </div>

                  {/* 2. Polymorphic Box Shape & Custom Box Skin */}
                  <div className={drawer.section}>
                     <span className={drawer.section_title}>{func.translate('customizer.section_box')}</span>

                     <label className={drawer.field_label}>{func.translate('customizer.box_shape_label')}</label>
                     <select
                        value={state.visual.boxShape}
                        onChange={(event) =>
                           func.updateVisual({
                              boxShape: event.target.value as Types.Box_Shape_Id,
                              boxGeometryOverride: null,
                           })
                        }
                        className={drawer.select_input}
                     >
                        {param.boxShapeOptions.map((shapeId) => (
                           <option
                              key={shapeId}
                              value={shapeId}
                           >
                              {func.translate(`customizer.box_shapes.${shapeId}`)}
                           </option>
                        ))}
                     </select>

                     {state.visual.boxShape === 'custom_model_3d' && (
                        <>
                           <label className={drawer.field_label}>
                              {func.translate('customizer.box_model_3d_label')}
                           </label>
                           <input
                              type="text"
                              value={state.visual.boxModel3dUrl ?? ''}
                              placeholder={func.translate('customizer.box_model_3d_placeholder')}
                              onChange={(event) =>
                                 func.updateVisual({ boxModel3dUrl: event.target.value.trim() || null })
                              }
                              className={drawer.text_input}
                           />
                           <input
                              ref={boxModelFileInputRef}
                              type="file"
                              accept=".glb,.gltf,model/gltf-binary,model/gltf+json"
                              onChange={func.handleBoxModelFileUpload}
                              className={drawer.hidden_file}
                           />
                           <div className={drawer.btn_row}>
                              <button
                                 type="button"
                                 onClick={() => boxModelFileInputRef.current?.click()}
                                 className={drawer.chip_btn({ active: false })}
                              >
                                 <Upload size={13} />
                                 <span>{func.translate('customizer.upload_box_model_btn')}</span>
                              </button>

                              {state.visual.boxModel3dUrl && (
                                 <button
                                    type="button"
                                    onClick={() => func.updateVisual({ boxModel3dUrl: null })}
                                    className={drawer.danger_btn}
                                 >
                                    <RotateCcw size={13} />
                                    <span>{func.translate('customizer.reset_box_model_btn')}</span>
                                 </button>
                              )}
                           </div>
                        </>
                     )}

                     {state.visual.boxShape === 'custom_image' && (
                        <>
                           <label className={drawer.field_label}>{func.translate('customizer.box_front_label')}</label>
                           <input
                              ref={boxFrontFileInputRef}
                              type="file"
                              accept="image/png,image/webp,image/svg+xml"
                              onChange={func.handleBoxFrontFileUpload}
                              className={drawer.hidden_file}
                           />
                           <div className={drawer.btn_row}>
                              <button
                                 type="button"
                                 onClick={() => boxFrontFileInputRef.current?.click()}
                                 className={drawer.chip_btn({ active: false })}
                              >
                                 <Upload size={13} />
                                 <span>{func.translate('customizer.upload_box_front_btn')}</span>
                              </button>

                              {state.visual.boxFrontImageUrl && (
                                 <button
                                    type="button"
                                    onClick={() => func.updateVisual({ boxFrontImageUrl: null })}
                                    className={drawer.danger_btn}
                                 >
                                    <RotateCcw size={13} />
                                    <span>{func.translate('customizer.reset_box_front_btn')}</span>
                                 </button>
                              )}
                           </div>
                        </>
                     )}

                     <label className={drawer.field_label}>{func.translate('customizer.box_title_label')}</label>
                     <input
                        type="text"
                        value={state.visual.boxTitleText}
                        placeholder={func.translate('customizer.box_title_placeholder')}
                        onChange={(event) => func.updateVisual({ boxTitleText: event.target.value })}
                        className={drawer.text_input}
                     />

                     <label className={drawer.field_label}>{func.translate('customizer.box_emblem_label')}</label>
                     <input
                        ref={boxEmblemFileInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/svg+xml"
                        onChange={func.handleBoxEmblemFileUpload}
                        className={drawer.hidden_file}
                     />
                     <div className={drawer.btn_row}>
                        <button
                           type="button"
                           onClick={() => boxEmblemFileInputRef.current?.click()}
                           className={drawer.chip_btn({ active: false })}
                        >
                           <Upload size={13} />
                           <span>{func.translate('customizer.upload_emblem_btn')}</span>
                        </button>

                        {state.visual.boxEmblemImageUrl && (
                           <button
                              type="button"
                              onClick={() => func.updateVisual({ boxEmblemImageUrl: null })}
                              className={drawer.danger_btn}
                           >
                              <RotateCcw size={13} />
                              <span>{func.translate('customizer.reset_emblem_btn')}</span>
                           </button>
                        )}
                     </div>

                     <label className={drawer.field_label}>{func.translate('customizer.box_mouth_width_label')}</label>
                     <div className={drawer.range_row}>
                        <input
                           type="range"
                           min={36}
                           max={90}
                           value={param.boxGeometry.mouthWidthPercent}
                           onChange={(event) =>
                              func.updateVisual({
                                 boxGeometryOverride: {
                                    ...state.visual.boxGeometryOverride,
                                    mouthWidthPercent: Number(event.target.value),
                                 },
                              })
                           }
                           className={drawer.range_input}
                        />
                        <span className={drawer.range_val}>{param.boxGeometry.mouthWidthPercent}%</span>
                     </div>
                  </div>

                  {/* 3. Custom Stage Background */}
                  <div className={drawer.section}>
                     <span className={drawer.section_title}>{func.translate('customizer.section_stage')}</span>
                     <input
                        type="text"
                        value={state.visual.backgroundImageUrl ?? ''}
                        placeholder={func.translate('customizer.bg_url_placeholder')}
                        onChange={(event) =>
                           func.updateVisual({ backgroundImageUrl: event.target.value.trim() || null })
                        }
                        className={drawer.text_input}
                     />

                     <input
                        ref={bgFileInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/svg+xml"
                        onChange={func.handleBgFileUpload}
                        className={drawer.hidden_file}
                     />

                     <div className={drawer.btn_row}>
                        <button
                           type="button"
                           onClick={() => bgFileInputRef.current?.click()}
                           className={drawer.chip_btn({ active: false })}
                        >
                           <Upload size={13} />
                           <span>{func.translate('customizer.upload_bg_btn')}</span>
                        </button>

                        {state.visual.backgroundImageUrl && (
                           <button
                              type="button"
                              onClick={() => func.updateVisual({ backgroundImageUrl: null })}
                              className={drawer.danger_btn}
                           >
                              <RotateCcw size={13} />
                              <span>{func.translate('customizer.reset_bg_btn')}</span>
                           </button>
                        )}
                     </div>
                  </div>

                  {/* 4. Standalone Preview Simulation Controls */}
                  {param.isStandalonePreview && (
                     <div className={drawer.section}>
                        <span className={drawer.section_title}>{func.translate('customizer.section_simulation')}</span>
                        <label className={drawer.field_label}>{func.translate('customizer.sim_count_label')}</label>
                        <input
                           type="number"
                           min={1}
                           max={2000}
                           value={state.simulationPoolInput}
                           onChange={(event) => func.setState(event.target.value, 'simulationPoolInput')}
                           className={drawer.text_input}
                        />

                        <div className={drawer.btn_row}>
                           <button
                              type="button"
                              onClick={func.handleApplySimulationPool}
                              className={drawer.chip_btn({ active: true })}
                           >
                              <span>{func.translate('customizer.sim_apply_btn')}</span>
                           </button>

                           <button
                              type="button"
                              onClick={func.handleResetWinnersOnly}
                              className={drawer.chip_btn({ active: false })}
                           >
                              <RotateCcw size={13} />
                              <span>{func.translate('customizer.sim_reset_winners_btn')}</span>
                           </button>
                        </div>

                        <p className={drawer.hint_text}>{func.translate('customizer.sim_hint')}</p>
                     </div>
                  )}
               </div>
            </aside>
         )}
      </div>
   );
};
