'use client';

import {
   AlignCenter,
   AlignHorizontalJustifyCenter,
   AlignLeft,
   AlignRight,
   AlignVerticalJustifyCenter,
   ArrowDown,
   ArrowUp,
   Copy,
   Download,
   Eye,
   EyeOff,
   FileArchive,
   FilePlus2,
   FolderDown,
   ImagePlus,
   Italic,
   Lock,
   Maximize,
   Printer,
   QrCode,
   RefreshCw,
   Save,
   Trash2,
   Type,
   Unlock,
   Users,
   X,
} from 'lucide-react';

import { getQrLayerTotalHeight } from './constants';
import { useLogic } from './use-logic';
import { useStyle } from './use-style';

import type * as Types from './type';

export const InvitationTemplateEditor: AdminWeb.Component<Types.Properties> = (properties) => {
   const {
      stageViewportRef,
      imageInputRef,
      bgImageInputRef,
      replaceImageInputRef,
      state,
      param,
      func,
   } = useLogic(properties);
   const { root, hidden_input, toolbar, workspace, sidebar, stage, inspector, batch_modal } = useStyle;

   const scaledWidth = Math.round(state.draft.width * param.displayScale);
   const scaledHeight = Math.round(state.draft.height * param.displayScale);
   const isBusy =
      state.isSaving || state.isUploadingAsset || state.isExporting || state.batchProgress.isRunning;
   const batchPercent =
      state.batchProgress.total > 0
         ? Math.min(100, Math.round((state.batchProgress.completed / state.batchProgress.total) * 100))
         : 0;

   return (
      <div className={root}>
         <input
            ref={imageInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/svg+xml"
            className={hidden_input}
            onChange={(e) => {
               const file = e.target.files?.[0];
               if (file) {
                  void func.importImageFile(file, 'layer');
               }
               e.target.value = '';
            }}
         />
         <input
            ref={bgImageInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/svg+xml"
            className={hidden_input}
            onChange={(e) => {
               const file = e.target.files?.[0];
               if (file) {
                  void func.importImageFile(file, 'background');
               }
               e.target.value = '';
            }}
         />
         <input
            ref={replaceImageInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/svg+xml"
            className={hidden_input}
            onChange={(e) => {
               const file = e.target.files?.[0];
               if (file) {
                  void func.importImageFile(file, 'replace');
               }
               e.target.value = '';
            }}
         />

         <div className={toolbar.wrapper}>
            <div className={toolbar.left}>
               <input
                  type="text"
                  value={state.draft.name}
                  placeholder={func.translate('toolbar.name_placeholder')}
                  onChange={(e) => func.updateDraft((prev) => ({ ...prev, name: e.target.value }))}
                  className={toolbar.name_input}
               />
               <select
                  value={param.activePresetId}
                  onChange={func.handlePresetChange}
                  className={toolbar.select}
               >
                  {param.presets.map((preset) => (
                     <option
                        key={preset.id}
                        value={preset.id}
                     >
                        {func.translate(preset.labelKey)} ({preset.width}×{preset.height})
                     </option>
                  ))}
                  {param.activePresetId === 'custom' && (
                     <option value="custom">
                        {func.translate('presets.custom')} ({state.draft.width}×{state.draft.height})
                     </option>
                  )}
               </select>
               <select
                  value={state.zoom}
                  onChange={(e) => func.setState(Number(e.target.value), 'zoom')}
                  className={toolbar.select}
               >
                  {param.zoomOptions.map((opt) => (
                     <option
                        key={opt.labelKey}
                        value={opt.value}
                     >
                        {func.translate(opt.labelKey)}
                     </option>
                  ))}
               </select>

               <span className={toolbar.divider} />

               <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => func.handleAddTextLayer()}
                  className={toolbar.button({ variant: 'secondary', disabled: isBusy })}
               >
                  <Type size={14} />
                  <span>{func.translate('toolbar.add_text')}</span>
               </button>
               <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => imageInputRef.current?.click()}
                  className={toolbar.button({ variant: 'secondary', disabled: isBusy })}
               >
                  <ImagePlus size={14} />
                  <span>
                     {state.isUploadingAsset
                        ? func.translate('toolbar.uploading_image')
                        : func.translate('toolbar.add_image')}
                  </span>
               </button>
               <button
                  type="button"
                  disabled={isBusy}
                  onClick={func.handleAddQrLayer}
                  className={toolbar.button({ variant: 'secondary', disabled: isBusy })}
               >
                  <QrCode size={14} />
                  <span>{func.translate('toolbar.add_qr')}</span>
               </button>
            </div>

            <div className={toolbar.right}>
               <span className={toolbar.provider_badge}>{state.provider}</span>

               <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => void func.handleSaveTemplate(false)}
                  className={toolbar.button({ variant: 'secondary', disabled: isBusy })}
               >
                  <Save size={14} />
                  <span>
                     {state.isSaving ? func.translate('toolbar.saving') : func.translate('toolbar.save_template')}
                  </span>
               </button>
               {state.draft.id && (
                  <button
                     type="button"
                     disabled={isBusy}
                     onClick={() => void func.handleSaveTemplate(true)}
                     className={toolbar.button({ variant: 'secondary', disabled: isBusy })}
                  >
                     <Copy size={14} />
                     <span>{func.translate('toolbar.save_copy')}</span>
                  </button>
               )}
               <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => void func.handlePrint()}
                  className={toolbar.button({ variant: 'secondary', disabled: isBusy })}
               >
                  <Printer size={14} />
                  <span>{func.translate('toolbar.print')}</span>
               </button>
               <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => void func.handleExportPng()}
                  className={toolbar.button({ variant: 'secondary', disabled: isBusy })}
               >
                  <Download size={14} />
                  <span>
                     {state.isExporting ? func.translate('toolbar.exporting') : func.translate('toolbar.export_png')}
                  </span>
               </button>
               <button
                  type="button"
                  disabled={isBusy}
                  onClick={func.handleOpenBatchModal}
                  className={toolbar.button({ variant: 'accent', disabled: isBusy })}
               >
                  <Users size={14} />
                  <span>
                     {param.scopeCounts.all > 0
                        ? func.translate('toolbar.batch_export_count', { count: param.scopeCounts.all })
                        : func.translate('toolbar.batch_export')}
                  </span>
               </button>
            </div>
         </div>

         <div className={workspace}>
            <aside className={sidebar.wrapper}>
               <div className={sidebar.tabs}>
                  <button
                     type="button"
                     onClick={() => func.setState('layers', 'sidebarTab')}
                     className={sidebar.tab({ active: state.sidebarTab === 'layers' })}
                  >
                     {func.translate('sidebar.layers_tab', { count: state.draft.layers.length })}
                  </button>
                  <button
                     type="button"
                     onClick={() => func.setState('templates', 'sidebarTab')}
                     className={sidebar.tab({ active: state.sidebarTab === 'templates' })}
                  >
                     {func.translate('sidebar.templates_tab', { count: state.templates.length })}
                  </button>
               </div>

               <div className={sidebar.body}>
                  {state.sidebarTab === 'layers' ? (
                     param.orderedLayersTopFirst.length === 0 ? (
                        <p className={sidebar.empty}>{func.translate('sidebar.no_layers')}</p>
                     ) : (
                        param.orderedLayersTopFirst.map((layer, revIdx) => {
                           const isSelected = layer.id === state.selectedLayerId;
                           const isTop = revIdx === 0;
                           const isBottom = revIdx === param.orderedLayersTopFirst.length - 1;

                           return (
                              <div
                                 key={layer.id}
                                 onClick={() => func.setState(layer.id, 'selectedLayerId')}
                                 className={sidebar.layer_item({
                                    selected: isSelected,
                                    hiddenLayer: !layer.visible,
                                 })}
                              >
                                 <div className={sidebar.layer_left}>
                                    {layer.kind === 'image' ? (
                                       <ImagePlus size={13} />
                                    ) : layer.kind === 'qr' ? (
                                       <QrCode size={13} />
                                    ) : (
                                       <Type size={13} />
                                    )}
                                    <span className={sidebar.layer_title}>
                                       {layer.kind === 'text' ? layer.text || layer.name : layer.name}
                                    </span>
                                 </div>
                                 <div
                                    onClick={(e) => e.stopPropagation()}
                                    className={sidebar.layer_actions}
                                 >
                                    <button
                                       type="button"
                                       disabled={isTop}
                                       title={func.translate('sidebar.move_up')}
                                       onClick={() => func.handleMoveLayerOrder(layer.id, 'up')}
                                       className={sidebar.icon_btn({ disabled: isTop })}
                                    >
                                       <ArrowUp size={12} />
                                    </button>
                                    <button
                                       type="button"
                                       disabled={isBottom}
                                       title={func.translate('sidebar.move_down')}
                                       onClick={() => func.handleMoveLayerOrder(layer.id, 'down')}
                                       className={sidebar.icon_btn({ disabled: isBottom })}
                                    >
                                       <ArrowDown size={12} />
                                    </button>
                                    <button
                                       type="button"
                                       title={func.translate('sidebar.toggle_visible')}
                                       onClick={() =>
                                          func.updateLayerById(layer.id, (l) => ({ ...l, visible: !l.visible }))
                                       }
                                       className={sidebar.icon_btn()}
                                    >
                                       {layer.visible ? <Eye size={12} /> : <EyeOff size={12} />}
                                    </button>
                                    <button
                                       type="button"
                                       title={func.translate('sidebar.toggle_lock')}
                                       onClick={() =>
                                          func.updateLayerById(layer.id, (l) => ({ ...l, locked: !l.locked }))
                                       }
                                       className={sidebar.icon_btn({ active: layer.locked })}
                                    >
                                       {layer.locked ? <Lock size={12} /> : <Unlock size={12} />}
                                    </button>
                                 </div>
                              </div>
                           );
                        })
                     )
                  ) : (
                     <>
                        <div className={sidebar.top_bar}>
                           <span className={sidebar.count_text}>
                              {func.translate('sidebar.saved_count', { count: state.templates.length })}
                           </span>
                           <button
                              type="button"
                              onClick={func.handleNewDraft}
                              className={toolbar.button({ variant: 'secondary' })}
                           >
                              <FilePlus2 size={13} />
                              <span>{func.translate('sidebar.new_blank')}</span>
                           </button>
                        </div>

                        {state.isLoadingList ? (
                           <p className={sidebar.empty}>{func.translate('sidebar.loading_templates')}</p>
                        ) : state.templates.length === 0 ? (
                           <p className={sidebar.empty}>{func.translate('sidebar.no_templates')}</p>
                        ) : (
                           state.templates.map((tpl) => {
                              const isCurrent = state.draft.id === tpl.id;
                              const isDeleting = state.deletingTemplateId === tpl.id;

                              return (
                                 <div
                                    key={tpl.id}
                                    onClick={() => void func.handleLoadTemplate(tpl.id)}
                                    className={sidebar.card({ active: isCurrent })}
                                 >
                                    <div className={sidebar.thumb_box}>
                                       {tpl.thumbnailKey ? (
                                          <img
                                             src={func.resolveAssetUrl(tpl.thumbnailKey)}
                                             alt={tpl.name}
                                             className={sidebar.thumb_img}
                                          />
                                       ) : (
                                          <span className={sidebar.thumb_placeholder}>
                                             {tpl.width} × {tpl.height}
                                          </span>
                                       )}
                                    </div>
                                    <div className={sidebar.card_footer}>
                                       <div className={sidebar.card_info}>
                                          <span className={sidebar.card_title}>{tpl.name}</span>
                                          <span className={sidebar.card_meta}>
                                             {tpl.width}×{tpl.height} px
                                          </span>
                                       </div>
                                       <button
                                          type="button"
                                          disabled={isDeleting}
                                          title={func.translate('sidebar.delete_template')}
                                          onClick={(e) => {
                                             e.stopPropagation();
                                             void func.handleDeleteTemplate(tpl.id);
                                          }}
                                          className={sidebar.icon_btn({ danger: true, disabled: isDeleting })}
                                       >
                                          <Trash2 size={13} />
                                       </button>
                                    </div>
                                 </div>
                              );
                           })
                        )}
                     </>
                  )}
               </div>
            </aside>

            <div
               ref={stageViewportRef}
               onPointerDown={() => func.setState('', 'selectedLayerId')}
               onDragOver={(e) => {
                  e.preventDefault();
                  func.setState(true, 'isDragOverStage');
               }}
               onDragLeave={(e) => {
                  e.preventDefault();
                  func.setState(false, 'isDragOverStage');
               }}
               onDrop={func.handleStageDrop}
               className={stage.viewport({ dragOver: state.isDragOverStage })}
            >
               <div
                  style={{
                     width: scaledWidth,
                     height: scaledHeight,
                  }}
                  className={stage.frame_shell}
               >
                  <div
                     style={{
                        width: state.draft.width,
                        height: state.draft.height,
                        backgroundColor: state.draft.backgroundColor,
                        transform: `scale(${param.displayScale})`,
                     }}
                     className={stage.canvas_surface}
                  >
                     {state.draft.backgroundImageKey && (
                        <img
                           src={func.resolveAssetUrl(state.draft.backgroundImageKey)}
                           alt=""
                           style={{ objectFit: state.draft.backgroundFit }}
                           className={stage.bg_image}
                        />
                     )}

                     {state.snapCenterX && <div className={stage.snap_guide_x} />}
                     {state.snapCenterY && <div className={stage.snap_guide_y} />}

                     {state.draft.layers.map((layer) => {
                        if (!layer.visible) {
                           return null;
                        }

                        const isSelected = layer.id === state.selectedLayerId;

                        if (layer.kind === 'image') {
                           return (
                              <div
                                 key={layer.id}
                                 onPointerDown={(e) => func.handleLayerDragStart(layer, e)}
                                 style={{
                                    left: layer.x,
                                    top: layer.y,
                                    width: layer.width,
                                    height: layer.height,
                                    opacity: layer.opacity,
                                 }}
                                 className={stage.layer_box({ selected: isSelected, locked: layer.locked })}
                              >
                                 <img
                                    src={func.resolveAssetUrl(layer.storageKey)}
                                    alt={layer.name}
                                    style={{
                                       objectFit: layer.objectFit,
                                       borderRadius: layer.borderRadius,
                                    }}
                                    className={stage.layer_image}
                                 />
                                 {isSelected && !layer.locked && (
                                    <div
                                       onPointerDown={(e) => func.handleLayerResizeStart(layer, 'corner', e)}
                                       className={stage.resize_corner}
                                    />
                                 )}
                              </div>
                           );
                        }

                        if (layer.kind === 'qr') {
                           const totalHeight = getQrLayerTotalHeight(layer);
                           const safePad = Math.max(
                              0,
                              Math.min(layer.padding, Math.floor(Math.min(layer.width, layer.height) * 0.35)),
                           );
                           const qrSize = Math.max(24, Math.min(layer.width, layer.height) - safePad * 2);
                           const qrBgAlphaHex = Math.round(Math.max(0, Math.min(1, layer.backgroundOpacity)) * 255)
                              .toString(16)
                              .padStart(2, '0');

                           return (
                              <div
                                 key={layer.id}
                                 onPointerDown={(e) => func.handleLayerDragStart(layer, e)}
                                 style={{
                                    left: layer.x,
                                    top: layer.y,
                                    width: layer.width,
                                    height: totalHeight,
                                    opacity: layer.opacity,
                                    borderRadius: layer.borderRadius,
                                    backgroundColor:
                                       layer.backgroundOpacity > 0
                                          ? `${layer.backgroundColor}${qrBgAlphaHex}`
                                          : 'transparent',
                                 }}
                                 className={stage.layer_box({ selected: isSelected, locked: layer.locked })}
                              >
                                 {isSelected && (
                                    <span className={stage.qr_badge}>
                                       QR • {param.previewTicketCode}
                                    </span>
                                 )}
                                 <div
                                    style={{
                                       paddingTop: Math.round((layer.height - qrSize) / 2),
                                    }}
                                    className={stage.qr_inner}
                                 >
                                    <img
                                       src={func.resolveStageQrSvgUrl(layer.foregroundColor)}
                                       alt={layer.name}
                                       style={{
                                          width: qrSize,
                                          height: qrSize,
                                       }}
                                       className={stage.qr_svg_img}
                                    />
                                    {layer.showTicketCode && (
                                       <span
                                          style={{
                                             marginTop: Math.max(4, Math.round((layer.height - qrSize) / 3)),
                                             fontSize: layer.ticketFontSize,
                                             color: layer.foregroundColor,
                                             paddingLeft: safePad,
                                             paddingRight: safePad,
                                          }}
                                          className={stage.qr_ticket_caption}
                                       >
                                          {param.previewTicketCode}
                                       </span>
                                    )}
                                 </div>
                                 {isSelected && !layer.locked && (
                                    <div
                                       onPointerDown={(e) => func.handleLayerResizeStart(layer, 'corner', e)}
                                       className={stage.resize_corner}
                                    />
                                 )}
                              </div>
                           );
                        }

                        const bgAlphaHex = Math.round(Math.max(0, Math.min(1, layer.backgroundOpacity)) * 255)
                           .toString(16)
                           .padStart(2, '0');
                        const renderedText = func.resolveStageText(layer.text);

                        return (
                           <div
                              key={layer.id}
                              onPointerDown={(e) => func.handleLayerDragStart(layer, e)}
                              style={{
                                 left: layer.x,
                                 top: layer.y,
                                 width: layer.width,
                                 opacity: layer.opacity,
                                 padding: layer.padding,
                                 borderRadius: layer.borderRadius,
                                 backgroundColor:
                                    layer.backgroundOpacity > 0
                                       ? `${layer.backgroundColor}${bgAlphaHex}`
                                       : 'transparent',
                              }}
                              className={stage.layer_box({ selected: isSelected, locked: layer.locked })}
                           >
                              <div
                                 style={{
                                    fontFamily: func.resolveFontFamily(layer.fontFamily),
                                    fontSize: layer.fontSize,
                                    fontWeight: layer.fontWeight,
                                    fontStyle: layer.italic ? 'italic' : 'normal',
                                    textTransform: layer.uppercase ? 'uppercase' : 'none',
                                    textAlign: layer.textAlign,
                                    color: layer.color,
                                    lineHeight: layer.lineHeight,
                                    letterSpacing: `${layer.letterSpacing}px`,
                                    textShadow: layer.shadow ? '0 3px 14px rgba(0, 0, 0, 0.48)' : 'none',
                                 }}
                                 className={stage.layer_text}
                              >
                                 {renderedText || ' '}
                              </div>
                              {isSelected && !layer.locked && (
                                 <div
                                    onPointerDown={(e) => func.handleLayerResizeStart(layer, 'east', e)}
                                    className={stage.resize_east}
                                 />
                              )}
                           </div>
                        );
                     })}
                  </div>
               </div>

               <span className={stage.drop_hint_pill}>{func.translate('stage.drop_hint')}</span>
            </div>

            <aside className={inspector.wrapper}>
               {!param.selectedLayer ? (
                  <>
                     <div className={inspector.section}>
                        <span className={inspector.section_title}>{func.translate('inspector.canvas_title')}</span>
                        <div className={inspector.row_2}>
                           <div className={inspector.field}>
                              <label className={inspector.label}>{func.translate('inspector.width')}</label>
                              <input
                                 type="number"
                                 min={200}
                                 max={8000}
                                 value={state.draft.width}
                                 onChange={(e) =>
                                    func.updateDraft((p) => ({
                                       ...p,
                                       width: Math.max(200, Math.min(8000, Number(e.target.value) || 200)),
                                    }))
                                 }
                                 className={inspector.input}
                              />
                           </div>
                           <div className={inspector.field}>
                              <label className={inspector.label}>{func.translate('inspector.height')}</label>
                              <input
                                 type="number"
                                 min={200}
                                 max={8000}
                                 value={state.draft.height}
                                 onChange={(e) =>
                                    func.updateDraft((p) => ({
                                       ...p,
                                       height: Math.max(200, Math.min(8000, Number(e.target.value) || 200)),
                                    }))
                                 }
                                 className={inspector.input}
                              />
                           </div>
                        </div>

                        <div className={inspector.field}>
                           <label className={inspector.label}>{func.translate('inspector.bg_color')}</label>
                           <div className={inspector.color_row}>
                              <input
                                 type="color"
                                 value={state.draft.backgroundColor}
                                 onChange={(e) =>
                                    func.updateDraft((p) => ({ ...p, backgroundColor: e.target.value }))
                                 }
                                 className={inspector.color_picker}
                              />
                              <input
                                 type="text"
                                 value={state.draft.backgroundColor}
                                 onChange={(e) =>
                                    func.updateDraft((p) => ({ ...p, backgroundColor: e.target.value }))
                                 }
                                 className={inspector.input}
                              />
                           </div>
                        </div>
                     </div>

                     <div className={inspector.section}>
                        <span className={inspector.section_title}>{func.translate('inspector.bg_image_title')}</span>
                        <div className={inspector.btn_group}>
                           <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => bgImageInputRef.current?.click()}
                              className={inspector.button({ variant: 'secondary', disabled: isBusy })}
                           >
                              <ImagePlus size={13} />
                              <span>{func.translate('inspector.upload_bg')}</span>
                           </button>
                           {state.draft.backgroundImageKey && (
                              <>
                                 <button
                                    type="button"
                                    onClick={() => void func.handleMatchBackgroundSize()}
                                    className={inspector.button({ variant: 'secondary' })}
                                 >
                                    <Maximize size={13} />
                                    <span>{func.translate('inspector.match_bg_size')}</span>
                                 </button>
                                 <button
                                    type="button"
                                    onClick={() => func.updateDraft((p) => ({ ...p, backgroundImageKey: null }))}
                                    className={inspector.button({ variant: 'danger' })}
                                 >
                                    <Trash2 size={13} />
                                    <span>{func.translate('inspector.remove_bg')}</span>
                                 </button>
                              </>
                           )}
                        </div>
                        {state.draft.backgroundImageKey && (
                           <div className={inspector.field}>
                              <label className={inspector.label}>{func.translate('inspector.bg_fit')}</label>
                              <select
                                 value={state.draft.backgroundFit}
                                 onChange={(e) =>
                                    func.updateDraft((p) => ({
                                       ...p,
                                       backgroundFit: e.target.value as Types.ImageFit,
                                    }))
                                 }
                                 className={inspector.input}
                              >
                                 <option value="cover">{func.translate('inspector.fit_cover')}</option>
                                 <option value="contain">{func.translate('inspector.fit_contain')}</option>
                              </select>
                           </div>
                        )}
                     </div>

                     <div className={inspector.section}>
                        <span className={inspector.section_title}>{func.translate('inspector.guest_personalization_title')}</span>
                        <div className={inspector.btn_group}>
                           <button
                              type="button"
                              onClick={func.handleAddQrLayer}
                              className={inspector.chip_accent_btn}
                           >
                              <QrCode size={12} />
                              <span>+ {func.translate('toolbar.add_qr')}</span>
                           </button>
                           {param.guestVariableChips.map((chip) => (
                              <button
                                 key={chip.token}
                                 type="button"
                                 onClick={() =>
                                    func.handleAddTextLayer(chip.token, func.translate(chip.defaultLayerNameKey))
                                 }
                                 className={inspector.chip_btn}
                              >
                                 + {func.translate(chip.labelKey)}
                              </button>
                           ))}
                        </div>

                        {param.availableGames.length > 1 && (
                           <div className={inspector.field}>
                              <label className={inspector.label}>{func.translate('inspector.source_game')}</label>
                              <select
                                 value={param.effectiveGameId}
                                 onChange={(e) => func.handleSelectExportGame(e.target.value)}
                                 className={inspector.input}
                              >
                                 {param.availableGames.map((g) => (
                                    <option
                                       key={g.id}
                                       value={g.id}
                                    >
                                       {g.name}
                                    </option>
                                 ))}
                              </select>
                           </div>
                        )}

                        {param.effectiveGameId && (
                           <div className={inspector.field}>
                              <label className={inspector.label}>
                                 {func.translate('inspector.preview_guest', { count: state.attendants.length })}
                              </label>
                              <select
                                 value={state.previewAttendantId}
                                 disabled={state.isLoadingAttendants || state.attendants.length === 0}
                                 onChange={(e) => func.setState(e.target.value, 'previewAttendantId')}
                                 className={inspector.input}
                              >
                                 <option value="">{func.translate('inspector.preview_template_tokens')}</option>
                                 {state.attendants.slice(0, 200).map((att) => (
                                    <option
                                       key={att.id}
                                       value={att.id}
                                    >
                                       {att.ticket_code} — {[att.salutation, att.full_name].filter(Boolean).join(' ')}
                                    </option>
                                 ))}
                              </select>
                           </div>
                        )}
                     </div>

                     {param.event && (
                        <div className={inspector.section}>
                           <span className={inspector.section_title}>{func.translate('inspector.quick_event')}</span>
                           <div className={inspector.btn_group}>
                              <button
                                 type="button"
                                 onClick={() => func.handleAddTextLayer(param.event!.name, 'Tên sự kiện')}
                                 className={inspector.chip_btn}
                              >
                                 + {func.translate('inspector.chip_event_name')}
                              </button>
                              {param.event.location_name && (
                                 <button
                                    type="button"
                                    onClick={() =>
                                       func.handleAddTextLayer(`Địa điểm: ${param.event!.location_name}`, 'Địa điểm')
                                    }
                                    className={inspector.chip_btn}
                                 >
                                    + {func.translate('inspector.chip_location')}
                                 </button>
                              )}
                              {param.formattedEventStartTime && (
                                 <button
                                    type="button"
                                    onClick={() =>
                                       func.handleAddTextLayer(
                                          `Thời gian: ${param.formattedEventStartTime}`,
                                          'Thời gian',
                                       )
                                    }
                                    className={inspector.chip_btn}
                                 >
                                    + {func.translate('inspector.chip_time')}
                                 </button>
                              )}
                           </div>
                        </div>
                     )}
                  </>
               ) : (
                  <>
                     <div className={inspector.section}>
                        <div className={inspector.section_header}>
                           <span className={inspector.section_title}>
                              {param.selectedLayer.kind === 'text'
                                 ? func.translate('inspector.text_layer_title')
                                 : param.selectedLayer.kind === 'qr'
                                   ? func.translate('inspector.qr_layer_title')
                                   : func.translate('inspector.image_layer_title')}
                           </span>
                           <div className={inspector.btn_group}>
                              <button
                                 type="button"
                                 title={func.translate('inspector.center_x')}
                                 onClick={() => func.handleCenterLayer('x')}
                                 className={inspector.icon_btn()}
                              >
                                 <AlignHorizontalJustifyCenter size={13} />
                              </button>
                              <button
                                 type="button"
                                 title={func.translate('inspector.center_y')}
                                 onClick={() => func.handleCenterLayer('y')}
                                 className={inspector.icon_btn()}
                              >
                                 <AlignVerticalJustifyCenter size={13} />
                              </button>
                              <button
                                 type="button"
                                 title={func.translate('inspector.duplicate')}
                                 onClick={() => func.handleDuplicateLayer(param.selectedLayer!.id)}
                                 className={inspector.icon_btn()}
                              >
                                 <Copy size={13} />
                              </button>
                              <button
                                 type="button"
                                 title={func.translate('inspector.delete_layer')}
                                 onClick={() => func.handleDeleteSelectedLayer(param.selectedLayer!.id)}
                                 className={inspector.icon_btn({ danger: true })}
                              >
                                 <Trash2 size={13} />
                              </button>
                           </div>
                        </div>

                        <div className={inspector.row_3}>
                           <div className={inspector.field}>
                              <label className={inspector.label}>X (px)</label>
                              <input
                                 type="number"
                                 value={param.selectedLayer.x}
                                 onChange={(e) =>
                                    func.updateLayerById(param.selectedLayer!.id, (l) => ({
                                       ...l,
                                       x: Number(e.target.value) || 0,
                                    }))
                                 }
                                 className={inspector.input}
                              />
                           </div>
                           <div className={inspector.field}>
                              <label className={inspector.label}>Y (px)</label>
                              <input
                                 type="number"
                                 value={param.selectedLayer.y}
                                 onChange={(e) =>
                                    func.updateLayerById(param.selectedLayer!.id, (l) => ({
                                       ...l,
                                       y: Number(e.target.value) || 0,
                                    }))
                                 }
                                 className={inspector.input}
                              />
                           </div>
                           <div className={inspector.field}>
                              <label className={inspector.label}>
                                 {param.selectedLayer.kind === 'qr' ? func.translate('inspector.qr_size') : 'W (px)'}
                              </label>
                              <input
                                 type="number"
                                 min={40}
                                 value={param.selectedLayer.width}
                                 onChange={(e) => {
                                    const nextW = Math.max(40, Number(e.target.value) || 40);
                                    func.updateLayerById(param.selectedLayer!.id, (l) =>
                                       l.kind === 'qr'
                                          ? { ...l, width: nextW, height: nextW }
                                          : { ...l, width: nextW },
                                    );
                                 }}
                                 className={inspector.input}
                              />
                           </div>
                        </div>
                     </div>

                     {param.selectedLayer.kind === 'text' ? (
                        <>
                           <div className={inspector.section}>
                              <div className={inspector.field}>
                                 <label className={inspector.label}>{func.translate('inspector.text_content')}</label>
                                 <textarea
                                    value={param.selectedLayer.text}
                                    onChange={(e) =>
                                       func.updateLayerById(param.selectedLayer!.id, (l) =>
                                          l.kind === 'text' ? { ...l, text: e.target.value } : l,
                                       )
                                    }
                                    className={inspector.textarea}
                                 />
                              </div>

                              <div className={inspector.field}>
                                 <label className={inspector.label}>
                                    {func.translate('inspector.insert_guest_token')}
                                 </label>
                                 <div className={inspector.btn_group}>
                                    {param.guestVariableChips.map((chip) => (
                                       <button
                                          key={chip.token}
                                          type="button"
                                          onClick={() => func.handleInsertTokenIntoSelectedText(chip.token)}
                                          className={inspector.chip_btn}
                                       >
                                          + {func.translate(chip.labelKey)}
                                       </button>
                                    ))}
                                 </div>
                              </div>

                              <div className={inspector.field}>
                                 <label className={inspector.label}>{func.translate('inspector.font_family')}</label>
                                 <select
                                    value={param.selectedLayer.fontFamily}
                                    onChange={(e) =>
                                       func.updateLayerById(param.selectedLayer!.id, (l) =>
                                          l.kind === 'text' ? { ...l, fontFamily: e.target.value } : l,
                                       )
                                    }
                                    style={{ fontFamily: func.resolveFontFamily(param.selectedLayer.fontFamily) }}
                                    className={inspector.input}
                                 >
                                    {param.fontOptions.map((font) => (
                                       <option
                                          key={font.value}
                                          value={font.value}
                                          style={{ fontFamily: func.resolveFontFamily(font.value) }}
                                       >
                                          {font.label}
                                       </option>
                                    ))}
                                 </select>
                              </div>

                              <div className={inspector.row_2}>
                                 <div className={inspector.field}>
                                    <label className={inspector.label}>{func.translate('inspector.font_size')}</label>
                                    <input
                                       type="number"
                                       min={10}
                                       max={600}
                                       value={param.selectedLayer.fontSize}
                                       onChange={(e) =>
                                          func.updateLayerById(param.selectedLayer!.id, (l) =>
                                             l.kind === 'text'
                                                ? { ...l, fontSize: Math.max(10, Number(e.target.value) || 10) }
                                                : l,
                                          )
                                       }
                                       className={inspector.input}
                                    />
                                 </div>
                                 <div className={inspector.field}>
                                    <label className={inspector.label}>{func.translate('inspector.font_weight')}</label>
                                    <select
                                       value={param.selectedLayer.fontWeight}
                                       onChange={(e) =>
                                          func.updateLayerById(param.selectedLayer!.id, (l) =>
                                             l.kind === 'text' ? { ...l, fontWeight: Number(e.target.value) } : l,
                                          )
                                       }
                                       className={inspector.input}
                                    >
                                       {param.weightOptions.map((w) => (
                                          <option
                                             key={w.value}
                                             value={w.value}
                                          >
                                             {func.translate(w.labelKey)}
                                          </option>
                                       ))}
                                    </select>
                                 </div>
                              </div>

                              <div className={inspector.btn_group}>
                                 <button
                                    type="button"
                                    onClick={() =>
                                       func.updateLayerById(param.selectedLayer!.id, (l) =>
                                          l.kind === 'text' ? { ...l, textAlign: 'left' } : l,
                                       )
                                    }
                                    className={inspector.icon_btn({ active: param.selectedLayer.textAlign === 'left' })}
                                 >
                                    <AlignLeft size={13} />
                                 </button>
                                 <button
                                    type="button"
                                    onClick={() =>
                                       func.updateLayerById(param.selectedLayer!.id, (l) =>
                                          l.kind === 'text' ? { ...l, textAlign: 'center' } : l,
                                       )
                                    }
                                    className={inspector.icon_btn({
                                       active: param.selectedLayer.textAlign === 'center',
                                    })}
                                 >
                                    <AlignCenter size={13} />
                                 </button>
                                 <button
                                    type="button"
                                    onClick={() =>
                                       func.updateLayerById(param.selectedLayer!.id, (l) =>
                                          l.kind === 'text' ? { ...l, textAlign: 'right' } : l,
                                       )
                                    }
                                    className={inspector.icon_btn({
                                       active: param.selectedLayer.textAlign === 'right',
                                    })}
                                 >
                                    <AlignRight size={13} />
                                 </button>
                                 <button
                                    type="button"
                                    onClick={() =>
                                       func.updateLayerById(param.selectedLayer!.id, (l) =>
                                          l.kind === 'text' ? { ...l, italic: !l.italic } : l,
                                       )
                                    }
                                    className={inspector.icon_btn({ active: param.selectedLayer.italic })}
                                 >
                                    <Italic size={13} />
                                 </button>
                                 <button
                                    type="button"
                                    onClick={() =>
                                       func.updateLayerById(param.selectedLayer!.id, (l) =>
                                          l.kind === 'text' ? { ...l, uppercase: !l.uppercase } : l,
                                       )
                                    }
                                    className={inspector.icon_btn({ active: param.selectedLayer.uppercase })}
                                 >
                                    AA
                                 </button>
                                 <button
                                    type="button"
                                    onClick={() =>
                                       func.updateLayerById(param.selectedLayer!.id, (l) =>
                                          l.kind === 'text' ? { ...l, shadow: !l.shadow } : l,
                                       )
                                    }
                                    className={inspector.icon_btn({ active: param.selectedLayer.shadow })}
                                 >
                                    S
                                 </button>
                              </div>

                              <div className={inspector.field}>
                                 <label className={inspector.label}>{func.translate('inspector.text_color')}</label>
                                 <div className={inspector.color_row}>
                                    <input
                                       type="color"
                                       value={param.selectedLayer.color}
                                       onChange={(e) =>
                                          func.updateLayerById(param.selectedLayer!.id, (l) =>
                                             l.kind === 'text' ? { ...l, color: e.target.value } : l,
                                          )
                                       }
                                       className={inspector.color_picker}
                                    />
                                    <input
                                       type="text"
                                       value={param.selectedLayer.color}
                                       onChange={(e) =>
                                          func.updateLayerById(param.selectedLayer!.id, (l) =>
                                             l.kind === 'text' ? { ...l, color: e.target.value } : l,
                                          )
                                       }
                                       className={inspector.input}
                                    />
                                 </div>
                              </div>

                              <div className={inspector.row_2}>
                                 <div className={inspector.field}>
                                    <label className={inspector.label}>{func.translate('inspector.line_height')}</label>
                                    <input
                                       type="number"
                                       step={0.05}
                                       min={0.8}
                                       max={3}
                                       value={param.selectedLayer.lineHeight}
                                       onChange={(e) =>
                                          func.updateLayerById(param.selectedLayer!.id, (l) =>
                                             l.kind === 'text'
                                                ? { ...l, lineHeight: Number(e.target.value) || 1.2 }
                                                : l,
                                          )
                                       }
                                       className={inspector.input}
                                    />
                                 </div>
                                 <div className={inspector.field}>
                                    <label className={inspector.label}>
                                       {func.translate('inspector.letter_spacing')}
                                    </label>
                                    <input
                                       type="number"
                                       step={0.5}
                                       min={-10}
                                       max={50}
                                       value={param.selectedLayer.letterSpacing}
                                       onChange={(e) =>
                                          func.updateLayerById(param.selectedLayer!.id, (l) =>
                                             l.kind === 'text'
                                                ? { ...l, letterSpacing: Number(e.target.value) || 0 }
                                                : l,
                                          )
                                       }
                                       className={inspector.input}
                                    />
                                 </div>
                              </div>
                           </div>

                           <div className={inspector.section}>
                              <span className={inspector.section_title}>{func.translate('inspector.box_bg')}</span>
                              <div className={inspector.color_row}>
                                 <input
                                    type="color"
                                    value={param.selectedLayer.backgroundColor}
                                    onChange={(e) =>
                                       func.updateLayerById(param.selectedLayer!.id, (l) =>
                                          l.kind === 'text' ? { ...l, backgroundColor: e.target.value } : l,
                                       )
                                    }
                                    className={inspector.color_picker}
                                 />
                                 <input
                                    type="range"
                                    min={0}
                                    max={1}
                                    step={0.05}
                                    value={param.selectedLayer.backgroundOpacity}
                                    onChange={(e) =>
                                       func.updateLayerById(param.selectedLayer!.id, (l) =>
                                          l.kind === 'text'
                                             ? { ...l, backgroundOpacity: Number(e.target.value) }
                                             : l,
                                       )
                                    }
                                    className={inspector.range}
                                 />
                              </div>
                           </div>
                        </>
                     ) : param.selectedLayer.kind === 'qr' ? (
                        <div className={inspector.section}>
                           <p className={inspector.hint}>{func.translate('inspector.qr_hint')}</p>

                           <div className={inspector.field}>
                              <label className={inspector.label}>{func.translate('inspector.qr_fg_color')}</label>
                              <div className={inspector.color_row}>
                                 <input
                                    type="color"
                                    value={param.selectedLayer.foregroundColor}
                                    onChange={(e) =>
                                       func.updateLayerById(param.selectedLayer!.id, (l) =>
                                          l.kind === 'qr' ? { ...l, foregroundColor: e.target.value } : l,
                                       )
                                    }
                                    className={inspector.color_picker}
                                 />
                                 <input
                                    type="text"
                                    value={param.selectedLayer.foregroundColor}
                                    onChange={(e) =>
                                       func.updateLayerById(param.selectedLayer!.id, (l) =>
                                          l.kind === 'qr' ? { ...l, foregroundColor: e.target.value } : l,
                                       )
                                    }
                                    className={inspector.input}
                                 />
                              </div>
                           </div>

                           <div className={inspector.field}>
                              <label className={inspector.label}>{func.translate('inspector.qr_bg_color')}</label>
                              <div className={inspector.color_row}>
                                 <input
                                    type="color"
                                    value={param.selectedLayer.backgroundColor}
                                    onChange={(e) =>
                                       func.updateLayerById(param.selectedLayer!.id, (l) =>
                                          l.kind === 'qr' ? { ...l, backgroundColor: e.target.value } : l,
                                       )
                                    }
                                    className={inspector.color_picker}
                                 />
                                 <input
                                    type="range"
                                    min={0}
                                    max={1}
                                    step={0.05}
                                    value={param.selectedLayer.backgroundOpacity}
                                    onChange={(e) =>
                                       func.updateLayerById(param.selectedLayer!.id, (l) =>
                                          l.kind === 'qr' ? { ...l, backgroundOpacity: Number(e.target.value) } : l,
                                       )
                                    }
                                    className={inspector.range}
                                 />
                              </div>
                           </div>

                           <div className={inspector.row_2}>
                              <div className={inspector.field}>
                                 <label className={inspector.label}>{func.translate('inspector.qr_padding')}</label>
                                 <input
                                    type="number"
                                    min={0}
                                    max={400}
                                    value={param.selectedLayer.padding}
                                    onChange={(e) =>
                                       func.updateLayerById(param.selectedLayer!.id, (l) =>
                                          l.kind === 'qr'
                                             ? { ...l, padding: Math.max(0, Number(e.target.value) || 0) }
                                             : l,
                                       )
                                    }
                                    className={inspector.input}
                                 />
                              </div>
                              <div className={inspector.field}>
                                 <label className={inspector.label}>{func.translate('inspector.border_radius')}</label>
                                 <input
                                    type="number"
                                    min={0}
                                    max={1000}
                                    value={param.selectedLayer.borderRadius}
                                    onChange={(e) =>
                                       func.updateLayerById(param.selectedLayer!.id, (l) =>
                                          l.kind === 'qr'
                                             ? { ...l, borderRadius: Math.max(0, Number(e.target.value) || 0) }
                                             : l,
                                       )
                                    }
                                    className={inspector.input}
                                 />
                              </div>
                           </div>

                           <label className={inspector.checkbox_row}>
                              <input
                                 type="checkbox"
                                 checked={param.selectedLayer.showTicketCode}
                                 onChange={(e) =>
                                    func.updateLayerById(param.selectedLayer!.id, (l) =>
                                       l.kind === 'qr' ? { ...l, showTicketCode: e.target.checked } : l,
                                    )
                                 }
                                 className={inspector.checkbox}
                              />
                              <span>{func.translate('inspector.qr_show_ticket')}</span>
                           </label>

                           {param.selectedLayer.showTicketCode && (
                              <div className={inspector.field}>
                                 <label className={inspector.label}>
                                    {func.translate('inspector.qr_ticket_font_size')}
                                 </label>
                                 <input
                                    type="number"
                                    min={10}
                                    max={300}
                                    value={param.selectedLayer.ticketFontSize}
                                    onChange={(e) =>
                                       func.updateLayerById(param.selectedLayer!.id, (l) =>
                                          l.kind === 'qr'
                                             ? { ...l, ticketFontSize: Math.max(10, Number(e.target.value) || 10) }
                                             : l,
                                       )
                                    }
                                    className={inspector.input}
                                 />
                              </div>
                           )}

                           <div className={inspector.field}>
                              <label className={inspector.label}>
                                 {func.translate('inspector.opacity')} ({Math.round(param.selectedLayer.opacity * 100)}
                                 %)
                              </label>
                              <input
                                 type="range"
                                 min={0.05}
                                 max={1}
                                 step={0.05}
                                 value={param.selectedLayer.opacity}
                                 onChange={(e) =>
                                    func.updateLayerById(param.selectedLayer!.id, (l) => ({
                                       ...l,
                                       opacity: Number(e.target.value),
                                    }))
                                 }
                                 className={inspector.range}
                              />
                           </div>
                        </div>
                     ) : (
                        <div className={inspector.section}>
                           <div className={inspector.field}>
                              <label className={inspector.label}>H (px)</label>
                              <input
                                 type="number"
                                 min={40}
                                 value={param.selectedLayer.height}
                                 onChange={(e) =>
                                    func.updateLayerById(param.selectedLayer!.id, (l) =>
                                       l.kind === 'image'
                                          ? { ...l, height: Math.max(40, Number(e.target.value) || 40) }
                                          : l,
                                    )
                                 }
                                 className={inspector.input}
                              />
                           </div>

                           <div className={inspector.btn_group}>
                              <button
                                 type="button"
                                 disabled={isBusy}
                                 onClick={() => replaceImageInputRef.current?.click()}
                                 className={inspector.button({ variant: 'secondary', disabled: isBusy })}
                              >
                                 <ImagePlus size={13} />
                                 <span>{func.translate('inspector.replace_image')}</span>
                              </button>
                              <button
                                 type="button"
                                 onClick={func.handlePromoteImageToBackground}
                                 className={inspector.button({ variant: 'secondary' })}
                              >
                                 <Maximize size={13} />
                                 <span>{func.translate('inspector.set_as_bg')}</span>
                              </button>
                           </div>

                           <div className={inspector.row_2}>
                              <div className={inspector.field}>
                                 <label className={inspector.label}>{func.translate('inspector.bg_fit')}</label>
                                 <select
                                    value={param.selectedLayer.objectFit}
                                    onChange={(e) =>
                                       func.updateLayerById(param.selectedLayer!.id, (l) =>
                                          l.kind === 'image'
                                             ? { ...l, objectFit: e.target.value as Types.ImageFit }
                                             : l,
                                       )
                                    }
                                    className={inspector.input}
                                 >
                                    <option value="contain">{func.translate('inspector.fit_contain')}</option>
                                    <option value="cover">{func.translate('inspector.fit_cover')}</option>
                                 </select>
                              </div>
                              <div className={inspector.field}>
                                 <label className={inspector.label}>{func.translate('inspector.border_radius')}</label>
                                 <input
                                    type="number"
                                    min={0}
                                    max={1000}
                                    value={param.selectedLayer.borderRadius}
                                    onChange={(e) =>
                                       func.updateLayerById(param.selectedLayer!.id, (l) => ({
                                          ...l,
                                          borderRadius: Math.max(0, Number(e.target.value) || 0),
                                       }))
                                    }
                                    className={inspector.input}
                                 />
                              </div>
                           </div>

                           <div className={inspector.field}>
                              <label className={inspector.label}>
                                 {func.translate('inspector.opacity')} ({Math.round(param.selectedLayer.opacity * 100)}
                                 %)
                              </label>
                              <input
                                 type="range"
                                 min={0.05}
                                 max={1}
                                 step={0.05}
                                 value={param.selectedLayer.opacity}
                                 onChange={(e) =>
                                    func.updateLayerById(param.selectedLayer!.id, (l) => ({
                                       ...l,
                                       opacity: Number(e.target.value),
                                    }))
                                 }
                                 className={inspector.range}
                              />
                           </div>
                        </div>
                     )}
                  </>
               )}
            </aside>
         </div>

         {state.isBatchModalOpen && (
            <div
               onClick={func.handleCloseBatchModal}
               className={batch_modal.backdrop}
            >
               <div
                  onClick={(e) => e.stopPropagation()}
                  className={batch_modal.panel}
               >
                  <div className={batch_modal.header}>
                     <div className={batch_modal.header_info}>
                        <h3 className={batch_modal.title}>{func.translate('batch.title')}</h3>
                        <p className={batch_modal.subtitle}>{func.translate('batch.subtitle')}</p>
                     </div>
                     <button
                        type="button"
                        disabled={state.batchProgress.isRunning}
                        onClick={func.handleCloseBatchModal}
                        className={inspector.icon_btn({ disabled: state.batchProgress.isRunning })}
                     >
                        <X size={14} />
                     </button>
                  </div>

                  <div className={batch_modal.body}>
                     {!param.hasDynamicLayers && (
                        <div className={batch_modal.warning_box}>
                           <span>{func.translate('batch.no_qr_warning')}</span>
                           {!param.hasQrLayer && (
                              <button
                                 type="button"
                                 disabled={state.batchProgress.isRunning}
                                 onClick={func.handleAddQrLayer}
                                 className={toolbar.button({ variant: 'secondary' })}
                              >
                                 <QrCode size={13} />
                                 <span>{func.translate('toolbar.add_qr')}</span>
                              </button>
                           )}
                        </div>
                     )}

                     <div className={inspector.field}>
                        <div className={inspector.section_header}>
                           <label className={inspector.label}>{func.translate('batch.game_label')}</label>
                           {param.effectiveGameId && (
                              <button
                                 type="button"
                                 disabled={state.isLoadingAttendants || state.batchProgress.isRunning}
                                 onClick={func.handleRefreshAttendants}
                                 className={inspector.chip_btn}
                              >
                                 <RefreshCw size={11} />
                                 <span>{func.translate('batch.refresh_list')}</span>
                              </button>
                           )}
                        </div>
                        {param.availableGames.length === 0 ? (
                           <div className={batch_modal.warning_box}>{func.translate('batch.no_games')}</div>
                        ) : (
                           <select
                              value={param.effectiveGameId}
                              disabled={state.batchProgress.isRunning}
                              onChange={(e) => func.handleSelectExportGame(e.target.value)}
                              className={inspector.input}
                           >
                              {param.availableGames.map((g) => (
                                 <option
                                    key={g.id}
                                    value={g.id}
                                 >
                                    {g.name}
                                 </option>
                              ))}
                           </select>
                        )}
                     </div>

                     <div className={inspector.field}>
                        <label className={inspector.label}>{func.translate('batch.scope_label')}</label>
                        <div className={batch_modal.grid_2}>
                           <button
                              type="button"
                              disabled={state.batchProgress.isRunning}
                              onClick={() => func.setState('ALL', 'exportScope')}
                              className={batch_modal.choice_card({
                                 active: state.exportScope === 'ALL',
                                 disabled: state.batchProgress.isRunning,
                              })}
                           >
                              <span className={batch_modal.choice_title}>
                                 {func.translate('batch.scope_all', { count: param.scopeCounts.all })}
                              </span>
                              <span className={batch_modal.choice_desc}>{func.translate('batch.scope_all_desc')}</span>
                           </button>
                           <button
                              type="button"
                              disabled={state.batchProgress.isRunning}
                              onClick={() => func.setState('NOT_CHECKED_IN', 'exportScope')}
                              className={batch_modal.choice_card({
                                 active: state.exportScope === 'NOT_CHECKED_IN',
                                 disabled: state.batchProgress.isRunning,
                              })}
                           >
                              <span className={batch_modal.choice_title}>
                                 {func.translate('batch.scope_unchecked', { count: param.scopeCounts.notCheckedIn })}
                              </span>
                              <span className={batch_modal.choice_desc}>
                                 {func.translate('batch.scope_unchecked_desc')}
                              </span>
                           </button>
                           <button
                              type="button"
                              disabled={state.batchProgress.isRunning}
                              onClick={() => func.setState('EMAIL_PENDING', 'exportScope')}
                              className={batch_modal.choice_card({
                                 active: state.exportScope === 'EMAIL_PENDING',
                                 disabled: state.batchProgress.isRunning,
                              })}
                           >
                              <span className={batch_modal.choice_title}>
                                 {func.translate('batch.scope_email_pending', {
                                    count: param.scopeCounts.emailPending,
                                 })}
                              </span>
                              <span className={batch_modal.choice_desc}>
                                 {func.translate('batch.scope_email_pending_desc')}
                              </span>
                           </button>
                           <button
                              type="button"
                              disabled={state.batchProgress.isRunning}
                              onClick={() => func.setState('SINGLE_PREVIEW', 'exportScope')}
                              className={batch_modal.choice_card({
                                 active: state.exportScope === 'SINGLE_PREVIEW',
                                 disabled: state.batchProgress.isRunning,
                              })}
                           >
                              <span className={batch_modal.choice_title}>{func.translate('batch.scope_single')}</span>
                              <span className={batch_modal.choice_desc}>
                                 {func.translate('batch.scope_single_desc')}
                              </span>
                           </button>
                        </div>
                     </div>

                     <div className={inspector.field}>
                        <label className={inspector.label}>{func.translate('batch.format_label')}</label>
                        <div className={batch_modal.grid_2}>
                           <button
                              type="button"
                              disabled={state.batchProgress.isRunning}
                              onClick={() => func.setState('jpeg', 'exportFormat')}
                              className={batch_modal.choice_card({
                                 active: state.exportFormat === 'jpeg',
                                 disabled: state.batchProgress.isRunning,
                              })}
                           >
                              <span className={batch_modal.choice_title}>{func.translate('batch.format_jpeg')}</span>
                              <span className={batch_modal.choice_desc}>
                                 {func.translate('batch.format_jpeg_desc')}
                              </span>
                           </button>
                           <button
                              type="button"
                              disabled={state.batchProgress.isRunning}
                              onClick={() => func.setState('png', 'exportFormat')}
                              className={batch_modal.choice_card({
                                 active: state.exportFormat === 'png',
                                 disabled: state.batchProgress.isRunning,
                              })}
                           >
                              <span className={batch_modal.choice_title}>{func.translate('batch.format_png')}</span>
                              <span className={batch_modal.choice_desc}>{func.translate('batch.format_png_desc')}</span>
                           </button>
                        </div>
                     </div>

                     <div className={batch_modal.folder_box}>
                        <div className={inspector.section_header}>
                           <label className={inspector.label}>{func.translate('batch.folder_label')}</label>
                           <div className={batch_modal.folder_actions}>
                              <button
                                 type="button"
                                 disabled={state.batchProgress.isRunning}
                                 onClick={func.handleApplyExampleFolderPattern}
                                 className={inspector.chip_accent_btn}
                              >
                                 <span>{func.translate('batch.folder_preset_example')}</span>
                              </button>
                              {param.hasCustomFolderPattern && (
                                 <button
                                    type="button"
                                    disabled={state.batchProgress.isRunning}
                                    onClick={func.handleClearFolderPattern}
                                    className={inspector.chip_btn}
                                 >
                                    <span>{func.translate('batch.folder_clear')}</span>
                                 </button>
                              )}
                           </div>
                        </div>

                        <input
                           type="text"
                           disabled={state.batchProgress.isRunning}
                           value={state.exportFolderPattern}
                           placeholder={func.translate('batch.folder_placeholder')}
                           onChange={(e) => func.setState(e.target.value, 'exportFolderPattern')}
                           className={inspector.input}
                        />

                        <div className={batch_modal.folder_chips_group}>
                           <span className={batch_modal.folder_chips_label}>
                              {func.translate('batch.folder_insert_fields')}
                           </span>
                           <div className={inspector.btn_group}>
                              {param.folderFieldChips.map((chip) => (
                                 <button
                                    key={chip.token}
                                    type="button"
                                    disabled={state.batchProgress.isRunning}
                                    onClick={() => func.handleAppendFolderToken(chip.token)}
                                    className={inspector.chip_btn}
                                 >
                                    + {func.translate(chip.labelKey)} ({chip.token})
                                 </button>
                              ))}
                              {param.availableMetadataKeys.map((metaKey) => (
                                 <button
                                    key={`meta-${metaKey}`}
                                    type="button"
                                    disabled={state.batchProgress.isRunning}
                                    onClick={() => func.handleAppendFolderToken(metaKey)}
                                    className={inspector.chip_accent_btn}
                                 >
                                    + {metaKey}
                                 </button>
                              ))}
                           </div>
                        </div>

                        {param.hasCustomFolderPattern && (
                           <div className={inspector.field}>
                              <label className={inspector.label}>{func.translate('batch.folder_fallback_label')}</label>
                              <input
                                 type="text"
                                 disabled={state.batchProgress.isRunning}
                                 value={state.exportEmptyFolderFallback}
                                 placeholder={func.translate('batch.folder_fallback_placeholder')}
                                 onChange={(e) => func.setState(e.target.value, 'exportEmptyFolderFallback')}
                                 className={inspector.input}
                              />
                           </div>
                        )}

                        <div className={batch_modal.folder_preview_box}>
                           <span className={batch_modal.folder_preview_label}>
                              {func.translate('batch.folder_preview_label')}
                           </span>
                           <span className={batch_modal.folder_preview_path}>{param.folderPreviewPath}</span>
                        </div>
                     </div>

                     {param.targetExportCount >= 500 && (
                        <div className={batch_modal.info_box}>{func.translate('batch.large_volume_tip')}</div>
                     )}

                     {state.batchProgress.isRunning && (
                        <div className={batch_modal.progress_box}>
                           <div className={batch_modal.progress_top}>
                              <span>
                                 {func.translate('batch.progress_label', {
                                    completed: state.batchProgress.completed,
                                    total: state.batchProgress.total,
                                 })}
                              </span>
                              <span>{batchPercent}%</span>
                           </div>
                           <div className={batch_modal.progress_track}>
                              <div
                                 style={{ width: `${batchPercent}%` }}
                                 className={batch_modal.progress_fill}
                              />
                           </div>
                           <div className={batch_modal.progress_meta}>
                              <span className={batch_modal.progress_guest}>{state.batchProgress.currentLabel}</span>
                              {state.batchProgress.etaSeconds !== null && (
                                 <span>
                                    {func.translate('batch.eta_seconds', { seconds: state.batchProgress.etaSeconds })}
                                 </span>
                              )}
                           </div>
                        </div>
                     )}
                  </div>

                  <div className={batch_modal.footer}>
                     {state.batchProgress.isRunning ? (
                        <button
                           type="button"
                           onClick={func.handleCancelBatchExport}
                           className={toolbar.button({ variant: 'danger' })}
                        >
                           <X size={14} />
                           <span>{func.translate('batch.cancel_running')}</span>
                        </button>
                     ) : (
                        <button
                           type="button"
                           onClick={func.handleCloseBatchModal}
                           className={toolbar.button({ variant: 'secondary' })}
                        >
                           <span>{func.translate('batch.close')}</span>
                        </button>
                     )}

                     <div className={batch_modal.footer_right}>
                        {param.targetExportCount <= 1 && !param.hasCustomFolderPattern ? (
                           <button
                              type="button"
                              disabled={
                                 state.batchProgress.isRunning ||
                                 state.isLoadingAttendants ||
                                 param.targetExportCount === 0
                              }
                              onClick={() => void func.handleStartBatchExport('zip')}
                              className={toolbar.button({
                                 variant: 'primary',
                                 disabled:
                                    state.batchProgress.isRunning ||
                                    state.isLoadingAttendants ||
                                    param.targetExportCount === 0,
                              })}
                           >
                              <Download size={14} />
                              <span>{func.translate('batch.download_single')}</span>
                           </button>
                        ) : (
                           <>
                              <button
                                 type="button"
                                 disabled={
                                    state.batchProgress.isRunning ||
                                    state.isLoadingAttendants ||
                                    param.targetExportCount === 0
                                 }
                                 onClick={() => void func.handleStartBatchExport('zip')}
                                 className={toolbar.button({
                                    variant: param.supportsDirectoryPicker ? 'secondary' : 'primary',
                                    disabled:
                                       state.batchProgress.isRunning ||
                                       state.isLoadingAttendants ||
                                       param.targetExportCount === 0,
                                 })}
                              >
                                 <FileArchive size={14} />
                                 <span>
                                    {func.translate('batch.download_zip', { count: param.targetExportCount })}
                                 </span>
                              </button>
                              {param.supportsDirectoryPicker && (
                                 <button
                                    type="button"
                                    disabled={
                                       state.batchProgress.isRunning ||
                                       state.isLoadingAttendants ||
                                       param.targetExportCount === 0
                                    }
                                    onClick={() => void func.handleStartBatchExport('folder')}
                                    className={toolbar.button({
                                       variant: 'accent',
                                       disabled:
                                          state.batchProgress.isRunning ||
                                          state.isLoadingAttendants ||
                                          param.targetExportCount === 0,
                                    })}
                                 >
                                    <FolderDown size={14} />
                                    <span>
                                       {func.translate('batch.export_to_folder', { count: param.targetExportCount })}
                                    </span>
                                 </button>
                              )}
                           </>
                        )}
                     </div>
                  </div>
               </div>
            </div>
         )}
      </div>
   );
};
