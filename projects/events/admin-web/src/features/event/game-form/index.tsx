'use client';

import {
   Activity,
   Calendar,
   FileText,
   Gamepad2,
   ImagePlus,
   Loader2,
   Maximize,
   Monitor,
   Palette,
   QrCode,
   RotateCcw,
   Ruler,
   Sparkles,
   Upload,
} from 'lucide-react';

import { FormField } from '@admin-web/components/form-field';
import { modalFormStyle } from '@admin-web/components/modal/form-style';

import { useLogic } from './use-logic';
import { useStyle } from './use-style';

import type * as Types from './type';

export const GameForm: AdminWeb.Component<Types.Properties> = (properties) => {
   const { fileInputRef, param, func } = useLogic(properties);
   const { form, grid, full_span, footer } = modalFormStyle;
   const {
      backgroundPanel,
      backgroundToolbar,
      uploadBtn,
      resetBgBtn,
      hiddenFileInput,
      previewCard,
      previewLeft,
      previewThumbBox,
      previewThumbImg,
      previewMeta,
      previewBadge,
      previewUrl,
      spinnerIcon,
   } = useStyle;

   return (
      <form
         className={form}
         onSubmit={func.onSubmit}
      >
         <div className={grid}>
            <FormField
               id="game-event-id"
               className={full_span}
               Icon={Calendar}
               label={func.translate('fields.event_id.label')}
               required
               error={param.errors.event_id?.message}
            >
               <select
                  id="game-event-id"
                  {...func.register('event_id')}
               >
                  <option value="">{func.translate('fields.event_id.placeholder')}</option>
                  {param.events.map((event) => (
                     <option
                        key={event.id}
                        value={event.id}
                     >
                        {event.name} ({event.status})
                     </option>
                  ))}
               </select>
            </FormField>

            <FormField
               id="game-name"
               className={full_span}
               Icon={Gamepad2}
               label={func.translate('fields.name.label')}
               required
               error={param.errors.name?.message}
            >
               <input
                  id="game-name"
                  type="text"
                  placeholder={func.translate('fields.name.placeholder')}
                  {...func.register('name')}
               />
            </FormField>

            <FormField
               id="game-type"
               Icon={Sparkles}
               label={func.translate('fields.game_type.label')}
               required
               error={param.errors.game_type?.message}
            >
               <select
                  id="game-type"
                  {...func.register('game_type')}
               >
                  {param.gameTypeOptions.map((type) => (
                     <option
                        key={type}
                        value={type}
                     >
                        {func.translate(`game_types.${type}`)}
                     </option>
                  ))}
               </select>
            </FormField>

            <FormField
               id="game-status"
               Icon={Activity}
               label={func.translate('fields.status.label')}
               required
               error={param.errors.status?.message}
            >
               <select
                  id="game-status"
                  {...func.register('status')}
               >
                  {param.statusOptions.map((status) => (
                     <option
                        key={status}
                        value={status}
                     >
                        {func.translate(`statuses.${status}`)}
                     </option>
                  ))}
               </select>
            </FormField>

            {param.isLuckyDraw && (
               <>
                  <FormField
                     id="game-qr-check-in-mode"
                     className={full_span}
                     Icon={QrCode}
                     label={func.translate('fields.qr_check_in_mode.label')}
                     hint={func.translate('fields.qr_check_in_mode.hint')}
                     required
                     error={param.errors.qr_check_in_mode?.message}
                  >
                     <select
                        id="game-qr-check-in-mode"
                        {...func.register('qr_check_in_mode')}
                     >
                        {param.qrCheckInModeOptions.map((modeOption) => (
                           <option
                              key={modeOption}
                              value={modeOption}
                           >
                              {func.translate(`qr_check_in_modes.${modeOption}`)}
                           </option>
                        ))}
                     </select>
                  </FormField>

                  <FormField
                     id="game-theme"
                     className={full_span}
                     Icon={Palette}
                     label={func.translate('fields.theme.label')}
                     required
                     error={param.errors.theme?.message}
                  >
                     <select
                        id="game-theme"
                        {...func.register('theme', {
                           onChange: func.handleThemeChange,
                        })}
                     >
                        {param.themeOptions.map((themeOption) => (
                           <option
                              key={themeOption}
                              value={themeOption}
                           >
                              {func.translate(`themes.${themeOption}`)}
                           </option>
                        ))}
                     </select>
                  </FormField>

                  <FormField
                     id="game-resolution-preset"
                     Icon={Monitor}
                     label={func.translate('fields.resolution_preset.label')}
                     required
                     error={param.errors.resolution_preset?.message}
                  >
                     <select
                        id="game-resolution-preset"
                        {...func.register('resolution_preset', {
                           onChange: func.handlePresetChange,
                        })}
                     >
                        {param.resolutionPresetOptions.map((presetId) => (
                           <option
                              key={presetId}
                              value={presetId}
                           >
                              {presetId === 'theme_default'
                                 ? func.translate('resolution_presets.theme_default', {
                                      dimensions: param.themeDefaultLabel,
                                   })
                                 : func.translate(`resolution_presets.${presetId}`)}
                           </option>
                        ))}
                     </select>
                  </FormField>

                  <FormField
                     id="game-fit-mode"
                     Icon={Maximize}
                     label={func.translate('fields.fit_mode.label')}
                     required
                     error={param.errors.fit_mode?.message}
                  >
                     <select
                        id="game-fit-mode"
                        {...func.register('fit_mode')}
                     >
                        {param.fitModeOptions.map((fitMode) => (
                           <option
                              key={fitMode}
                              value={fitMode}
                           >
                              {func.translate(`fit_modes.${fitMode}`)}
                           </option>
                        ))}
                     </select>
                  </FormField>

                  <FormField
                     id="game-resolution-width"
                     Icon={Ruler}
                     label={func.translate('fields.resolution_width.label')}
                     required
                     error={param.errors.resolution_width?.message}
                  >
                     <input
                        id="game-resolution-width"
                        type="number"
                        min={1}
                        max={32768}
                        step={1}
                        placeholder="1920"
                        {...func.register('resolution_width', {
                           valueAsNumber: true,
                           onChange: func.handleWidthChange,
                        })}
                     />
                  </FormField>

                  <FormField
                     id="game-resolution-height"
                     Icon={Ruler}
                     label={func.translate('fields.resolution_height.label')}
                     required
                     error={param.errors.resolution_height?.message}
                  >
                     <input
                        id="game-resolution-height"
                        type="number"
                        min={1}
                        max={32768}
                        step={1}
                        placeholder="1080"
                        {...func.register('resolution_height', {
                           valueAsNumber: true,
                           onChange: func.handleHeightChange,
                        })}
                     />
                  </FormField>

                  <FormField
                     id="game-background-url"
                     className={full_span}
                     Icon={ImagePlus}
                     label={func.translate('fields.background_image_url.label')}
                     hint={func.translate('fields.background_image_url.hint')}
                     error={param.errors.background_image_url?.message}
                  >
                     <input
                        id="game-background-url"
                        type="text"
                        placeholder={func.translate('fields.background_image_url.placeholder')}
                        {...func.register('background_image_url')}
                     />
                  </FormField>

                  <div className={full_span}>
                     <div className={backgroundPanel}>
                        <div className={backgroundToolbar}>
                           <input
                              ref={fileInputRef}
                              type="file"
                              accept="image/png,image/jpeg,image/webp,image/svg+xml"
                              className={hiddenFileInput}
                              onChange={(event) => void func.handleUploadBackground(event)}
                           />
                           <button
                              type="button"
                              disabled={param.isUploadingBg || param.isPending}
                              onClick={func.handleTriggerFilePicker}
                              className={uploadBtn({ disabled: param.isUploadingBg || param.isPending })}
                           >
                              {param.isUploadingBg ? (
                                 <Loader2
                                    size={13}
                                    className={spinnerIcon}
                                 />
                              ) : (
                                 <Upload size={13} />
                              )}
                              <span>
                                 {param.isUploadingBg
                                    ? func.translate('actions.uploading_bg')
                                    : func.translate('actions.upload_bg')}
                              </span>
                           </button>

                           {param.hasCustomBackground && (
                              <button
                                 type="button"
                                 onClick={func.handleClearBackground}
                                 className={resetBgBtn}
                              >
                                 <RotateCcw size={12} />
                                 <span>{func.translate('actions.reset_default_bg')}</span>
                              </button>
                           )}
                        </div>

                        <div className={previewCard}>
                           <div className={previewLeft}>
                              <div className={previewThumbBox}>
                                 <img
                                    src={param.previewBackgroundUrl}
                                    alt=""
                                    className={previewThumbImg}
                                 />
                              </div>
                              <div className={previewMeta}>
                                 <span className={previewBadge({ custom: param.hasCustomBackground })}>
                                    {param.hasCustomBackground
                                       ? func.translate('background_preview.custom_active')
                                       : func.translate('background_preview.theme_default_active')}
                                 </span>
                                 <span className={previewUrl}>{param.previewBackgroundUrl}</span>
                              </div>
                           </div>
                        </div>
                     </div>
                  </div>
               </>
            )}

            <FormField
               id="game-description"
               className={full_span}
               Icon={FileText}
               label={func.translate('fields.description.label')}
               error={param.errors.description?.message}
            >
               <input
                  id="game-description"
                  type="text"
                  placeholder={func.translate('fields.description.placeholder')}
                  {...func.register('description')}
               />
            </FormField>
         </div>

         <div className={footer.wrapper}>
            {func.onCancel && (
               <button
                  type="button"
                  disabled={param.isPending}
                  className={footer.cancel_button}
                  onClick={func.onCancel}
               >
                  {func.translate('actions.cancel')}
               </button>
            )}
            <button
               type="submit"
               disabled={param.isSubmitDisabled}
               className={footer.submit_button({ disabled: param.isSubmitDisabled })}
            >
               {func.translate(`actions.${param.mode}_saving_${param.isPending}`)}
            </button>
         </div>
      </form>
   );
};
