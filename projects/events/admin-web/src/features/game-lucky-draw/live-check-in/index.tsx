'use client';

import { useRef } from 'react';
import {
   ArrowUp,
   BedDouble,
   Building2,
   Clock,
   Loader2,
   QrCode,
   Search,
   UserCheck,
   Volume2,
   VolumeX,
   X,
} from 'lucide-react';

import { useLogic } from './use-logic';
import { useStyle } from './use-style';

import type * as Types from './type';

export const LiveCheckIn: AdminWeb.Component<Types.Properties> = (properties) => {
   const viewportRef = useRef<HTMLDivElement>(null);

   const { state, param, func } = useLogic(properties, viewportRef);
   const { root, header, stats, controls, feed } = useStyle;

   const formatExactTime = (iso: string | null) => {
      if (!iso) {
         return '—';
      }

      return new Date(iso).toLocaleTimeString('vi-VN', {
         hour: '2-digit',
         minute: '2-digit',
         second: '2-digit',
      });
   };

   const formatAttendantName = (attendant: Pick<Types.Attendant, 'salutation' | 'full_name'>) => {
      return [attendant.salutation?.trim(), attendant.full_name].filter(Boolean).join(' ');
   };

   const formatRepresentativeSummary = (
      attendant: Pick<Types.Attendant, 'representative_salutation' | 'representative' | 'representative_phone'>,
   ) => {
      const repName = [attendant.representative_salutation?.trim(), attendant.representative?.trim()]
         .filter(Boolean)
         .join(' ');
      const phone = attendant.representative_phone?.trim() ?? '';

      if (repName && phone) {
         return `${repName} (${phone})`;
      }

      return repName || phone;
   };

   return (
      <section className={root.wrapper({ className: param.className })}>
         <div className={header.wrapper}>
            <div className={header.title_group}>
               <h3 className={header.title}>{func.translate('title')}</h3>
               <span className={header.live_pill({ connected: state.isRealtimeConnected })}>
                  <span className={header.live_dot({ connected: state.isRealtimeConnected })} />
                  {state.isRealtimeConnected
                     ? func.translate('status.live')
                     : func.translate('status.connecting')}
               </span>
            </div>

            <div className={header.actions}>
               <button
                  type="button"
                  title={
                     state.isSoundEnabled
                        ? func.translate('actions.sound_on')
                        : func.translate('actions.sound_off')
                  }
                  onClick={func.handleToggleSound}
                  className={header.sound_btn({ active: state.isSoundEnabled })}
               >
                  {state.isSoundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
                  <span>
                     {state.isSoundEnabled
                        ? func.translate('actions.sound_label_on')
                        : func.translate('actions.sound_label_off')}
                  </span>
               </button>
            </div>
         </div>

         <div className={stats.wrapper}>
            <div className={stats.item}>
               <span className={stats.label}>{func.translate('stats.checked_in')}</span>
               <span className={stats.value_success}>{state.checkedInCount}</span>
            </div>
            <div className={stats.item}>
               <span className={stats.label}>{func.translate('stats.remaining')}</span>
               <span className={stats.value}>{param.remainingCount}</span>
            </div>
            <div className={stats.item}>
               <span className={stats.label}>{func.translate('stats.total')}</span>
               <span className={stats.value}>{state.totalCount}</span>
            </div>
            <div className={stats.item}>
               <div className={stats.rate_row}>
                  <span className={stats.label}>{func.translate('stats.rate')}</span>
                  <span className={stats.value}>{param.attendanceRate}%</span>
               </div>
               <div className={stats.progress_track}>
                  <div
                     style={{ width: `${param.attendanceRate}%` }}
                     className={stats.progress_fill}
                  />
               </div>
            </div>
         </div>

         <div className={controls.wrapper}>
            <div className={controls.top_row}>
               <div className={controls.search_box}>
                  <Search className={controls.search_icon} />
                  <input
                     type="text"
                     value={state.searchKeyword}
                     placeholder={func.translate('filters.search_placeholder')}
                     onChange={(event) => func.setState(event.target.value, 'searchKeyword')}
                     className={controls.search_input}
                  />
                  {state.searchKeyword && (
                     <button
                        type="button"
                        onClick={() => func.setState('', 'searchKeyword')}
                        className={controls.clear_btn}
                     >
                        <X size={14} />
                     </button>
                  )}
               </div>

               <div className={controls.chips_row}>
                  <button
                     type="button"
                     onClick={() => func.setState('ALL', 'methodFilter')}
                     className={controls.filter_chip({ active: state.methodFilter === 'ALL' })}
                  >
                     {func.translate('filters.method_all')}
                  </button>
                  <button
                     type="button"
                     onClick={() => func.setState('QR_SCAN', 'methodFilter')}
                     className={controls.filter_chip({ active: state.methodFilter === 'QR_SCAN' })}
                  >
                     <QrCode size={12} />
                     {func.translate('filters.method_qr')}
                  </button>
                  <button
                     type="button"
                     onClick={() => func.setState('MANUAL_SEARCH', 'methodFilter')}
                     className={controls.filter_chip({ active: state.methodFilter === 'MANUAL_SEARCH' })}
                  >
                     <Search size={12} />
                     {func.translate('filters.method_manual')}
                  </button>
                  <button
                     type="button"
                     onClick={() => func.setState(!state.onlyHasRepresentative, 'onlyHasRepresentative')}
                     className={controls.filter_chip({ active: state.onlyHasRepresentative })}
                  >
                     <UserCheck size={12} />
                     {func.translate('filters.has_representative')}
                  </button>
                  <button
                     type="button"
                     onClick={() => func.setState(!state.onlyAccommodation, 'onlyAccommodation')}
                     className={controls.filter_chip({ active: state.onlyAccommodation })}
                  >
                     <BedDouble size={12} />
                     {func.translate('filters.accommodation')}
                  </button>
                  <button
                     type="button"
                     onClick={() => func.setState(!state.onlyHasSale, 'onlyHasSale')}
                     className={controls.filter_chip({ active: state.onlyHasSale })}
                  >
                     {func.translate('filters.has_sale')}
                  </button>
               </div>
            </div>

            {param.hasActiveFilters && (
               <div className={controls.filter_summary}>
                  <span>
                     {func.translate('filters.match_summary', {
                        matched: param.filteredCount,
                        loaded: param.loadedCount,
                     })}
                  </span>
                  <button
                     type="button"
                     onClick={func.handleResetFilters}
                     className={controls.reset_filters_btn}
                  >
                     {func.translate('filters.clear')}
                  </button>
               </div>
            )}
         </div>

         <div className={feed.outer}>
            {state.unreadAboveCount > 0 && (
               <button
                  type="button"
                  onClick={func.handleScrollToTop}
                  className={feed.unread_pill}
               >
                  <ArrowUp size={13} />
                  <span>{func.translate('feed.unread_new', { count: state.unreadAboveCount })}</span>
               </button>
            )}

            <div
               ref={viewportRef}
               onScroll={func.handleViewportScroll}
               className={feed.viewport}
            >
               {state.isInitialLoading ? (
                  <div className={feed.empty_state}>
                     <Loader2 className={feed.loading_spinner} />
                     <span>{func.translate('feed.loading')}</span>
                  </div>
               ) : param.filteredCount === 0 ? (
                  <div className={feed.empty_state}>
                     <span>
                        {param.hasActiveFilters
                           ? func.translate('feed.empty_filtered')
                           : func.translate('feed.empty')}
                     </span>
                  </div>
               ) : (
                  <div
                     style={{ height: param.totalVirtualHeight }}
                     className={feed.runway}
                  >
                     {param.virtualItems.map(({ attendant, top, height, isFreshArrival, hasExtraRow }) => {
                        const orgLabel =
                           [attendant.company_name, attendant.group_name, attendant.department]
                              .filter(Boolean)
                              .join(' • ') || '—';
                        const repLabel = formatRepresentativeSummary(attendant);
                        const relativeLabel = func.formatRelativeTime(attendant.checked_in_at, attendant.id);
                        const methodKey =
                           attendant.check_in_method === 'MANUAL_SEARCH' ? 'MANUAL_SEARCH' : 'QR_SCAN';

                        return (
                           <div
                              key={attendant.id}
                              style={{
                                 top,
                                 height,
                              }}
                              className={feed.row_card({ fresh: isFreshArrival })}
                           >
                              <div className={feed.row_top}>
                                 <div className={feed.row_name_group}>
                                    {isFreshArrival && (
                                       <span className={feed.fresh_badge}>
                                          {func.translate('feed.new_badge')}
                                       </span>
                                    )}
                                    <span className={feed.row_name}>
                                       {formatAttendantName(attendant)}
                                    </span>
                                 </div>
                                 <span className={feed.ticket_badge}>{attendant.ticket_code}</span>
                              </div>

                              <div className={feed.row_time_line}>
                                 <div className={feed.time_left}>
                                    <Clock size={12} />
                                    <span className={feed.time_exact}>
                                       {formatExactTime(attendant.checked_in_at)}
                                    </span>
                                    {relativeLabel && (
                                       <span className={feed.time_relative}>• {relativeLabel}</span>
                                    )}
                                 </div>
                                 <div className={feed.badges_right}>
                                    {attendant.accommodation && (
                                       <span className={feed.accommodation_badge}>
                                          <BedDouble size={11} />
                                          {func.translate('row.accommodation')}
                                       </span>
                                    )}
                                    <span className={feed.method_badge({ method: methodKey })}>
                                       {methodKey === 'QR_SCAN'
                                          ? func.translate('row.method_qr')
                                          : func.translate('row.method_manual')}
                                    </span>
                                 </div>
                              </div>

                              <div className={feed.row_org_line}>
                                 <Building2 className={feed.org_icon} />
                                 <span
                                    title={orgLabel}
                                    className={feed.org_text}
                                 >
                                    {orgLabel}
                                 </span>
                              </div>

                              {hasExtraRow && (
                                 <div className={feed.row_extra_line}>
                                    {repLabel && (
                                       <span
                                          title={repLabel}
                                          className={feed.rep_pill}
                                       >
                                          {func.translate('row.rep_prefix')}: {repLabel}
                                       </span>
                                    )}
                                    {attendant.sale_in_charge?.trim() && (
                                       <span
                                          title={attendant.sale_in_charge}
                                          className={feed.sale_pill}
                                       >
                                          {func.translate('row.sale_prefix')}: {attendant.sale_in_charge}
                                       </span>
                                    )}
                                 </div>
                              )}
                           </div>
                        );
                     })}
                  </div>
               )}
            </div>
         </div>

         {(param.loadedCount > 0 || state.hasMore) && (
            <div className={feed.footer}>
               <span className={feed.footer_meta}>
                  {func.translate('feed.loaded_summary', {
                     loaded: param.loadedCount,
                     totalCheckedIn: Math.max(param.loadedCount, state.checkedInCount),
                  })}
               </span>
               {state.hasMore && (
                  <button
                     type="button"
                     disabled={state.isLoadingMore}
                     onClick={() => void func.handleLoadMore()}
                     className={feed.load_more_btn({ disabled: state.isLoadingMore })}
                  >
                     {state.isLoadingMore && <Loader2 className={feed.loading_spinner} />}
                     <span>
                        {state.isLoadingMore
                           ? func.translate('actions.loading_more')
                           : func.translate('actions.load_more')}
                     </span>
                  </button>
               )}
            </div>
         )}
      </section>
   );
};
