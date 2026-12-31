import { useCallback, useEffect, useImperativeHandle, useMemo, useRef } from 'react';
import { toast } from 'sonner';

import { supabase } from '@admin-web/adapters/supabase/browser';
import {
   QR_CHECK_IN_MODES,
   resolveLuckyDrawQrCheckInMode,
} from '@admin-web/features/game-lucky-draw/game-interface/constants';
import { useDeepState } from '@admin-web/hooks/deep-state';
import { useTranslate } from '@admin-web/locale';
import { useServicesGameLuckyDrawCheckInStats } from '@admin-web/services/game-lucky-draw/check-in-stats';
import { useServicesGameLuckyDrawRecentCheckIns } from '@admin-web/services/game-lucky-draw/recent-check-ins';
import { useServicesGameUpdateCheckInMode } from '@admin-web/services/game/update-check-in-mode';
import { playCheckInSound, unlockCheckInSound } from '@admin-web/utilities/check-in-sound';

import {
   getVirtualRowSlotHeight,
   hasExtendedAttendantRow,
   LIVE_CHECK_IN_PAGE_SIZE,
   LIVE_DELTA_SYNC_INTERVAL_MS,
   NEW_ARRIVAL_HIGHLIGHT_MS,
   normalizeVietnameseSearch,
   RELATIVE_TIME_TICK_MS,
   STATS_RECONCILE_DEBOUNCE_MS,
   TOP_STICKY_SCROLL_THRESHOLD_PX,
   VIRTUAL_DEFAULT_VIEWPORT_HEIGHT_PX,
   VIRTUAL_OVERSCAN_COUNT,
   VIRTUAL_ROW_GAP_PX,
} from './constants';

import type * as Types from './type';

const EPOCH_ZERO_ISO = '1970-01-01T00:00:00.000Z';

let liveChannelInstanceSeq = 0;

function compareCheckedInDesc(a: Types.Attendant, b: Types.Attendant): number {
   const timeA = a.checked_in_at ? Date.parse(a.checked_in_at) : 0;
   const timeB = b.checked_in_at ? Date.parse(b.checked_in_at) : 0;

   if (timeB !== timeA) {
      return timeB - timeA;
   }

   return b.id.localeCompare(a.id);
}

function pickNewerIsoTimestamp(currentIso: string | null, candidateIso?: string | null): string | null {
   if (!candidateIso) {
      return currentIso;
   }

   if (!currentIso) {
      return candidateIso;
   }

   return Date.parse(candidateIso) > Date.parse(currentIso) ? candidateIso : currentIso;
}

function mapRealtimeRecordToAttendant(record: Record<string, unknown>): Types.Attendant | null {
   const id = typeof record.id === 'string' ? record.id : '';
   const fullName = typeof record.full_name === 'string' ? record.full_name : '';
   const ticketCode = typeof record.ticket_code === 'string' ? record.ticket_code : '';

   if (!id || !fullName || !ticketCode) {
      return null;
   }

   return {
      id,
      salutation: typeof record.salutation === 'string' ? record.salutation : null,
      full_name: fullName,
      ticket_code: ticketCode,
      email: typeof record.email === 'string' ? record.email : null,
      phone: typeof record.phone === 'string' ? record.phone : null,
      company_name: typeof record.company_name === 'string' ? record.company_name : null,
      group_name: typeof record.group_name === 'string' ? record.group_name : null,
      department: typeof record.department === 'string' ? record.department : null,
      sale_in_charge: typeof record.sale_in_charge === 'string' ? record.sale_in_charge : null,
      accommodation: typeof record.accommodation === 'boolean' ? record.accommodation : null,
      representative_salutation:
         typeof record.representative_salutation === 'string' ? record.representative_salutation : null,
      representative: typeof record.representative === 'string' ? record.representative : null,
      representative_phone:
         typeof record.representative_phone === 'string' ? record.representative_phone : null,
      is_checked_in: Boolean(record.is_checked_in),
      checked_in_at: typeof record.checked_in_at === 'string' ? record.checked_in_at : null,
      check_in_method:
         record.check_in_method === 'QR_SCAN' || record.check_in_method === 'MANUAL_SEARCH'
            ? record.check_in_method
            : null,
      updated_at: typeof record.updated_at === 'string' ? record.updated_at : null,
   };
}

function findOffsetIndex(offsets: Float64Array, targetY: number): number {
   let low = 0;
   let high = Math.max(0, offsets.length - 2);

   while (low < high) {
      const mid = (low + high + 1) >> 1;
      if (offsets[mid] <= targetY) {
         low = mid;
      } else {
         high = mid - 1;
      }
   }

   return low;
}

export function useLogic(
   properties: Types.Properties,
   viewportRef: React.RefObject<HTMLDivElement | null>,
) {
   const {
      ref,
      gameId,
      gameConfig,
      canManageCheckInMode = false,
      onGameChange,
      isActive = true,
      onStatsChange,
      className,
   } = properties;

   const { translate } = useTranslate({
      prefix: 'features.game_luck_draw.live_check_in',
   });

   const { translate: translateRoot } = useTranslate({
      prefix: '',
   });

   const [state, setState, setStateRaw] = useDeepState<Types.State>({
      totalCount: 0,
      checkedInCount: 0,
      items: [],
      hasMore: false,
      isInitialLoading: true,
      isLoadingMore: false,
      isRealtimeConnected: false,
      isSoundEnabled: false,
      qrCheckInMode: resolveLuckyDrawQrCheckInMode(gameConfig),
      isUpdatingQrCheckInMode: false,
      searchKeyword: '',
      methodFilter: 'ALL',
      onlyHasRepresentative: false,
      onlyAccommodation: false,
      onlyHasSale: false,
      scrollTop: 0,
      viewportHeight: VIRTUAL_DEFAULT_VIEWPORT_HEIGHT_PX,
      unreadAboveCount: 0,
      freshArrivalMap: {},
      nowTick: 0,
   });

   const isSoundEnabledRef = useRef(false);
   const knownCheckedInIdsRef = useRef<Set<string>>(new Set());
   const newestCheckedInEpochRef = useRef(0);
   const oldestCheckedInEpochRef = useRef(0);
   const hasMoreRef = useRef(false);
   const statsDebounceRef = useRef<number | null>(null);
   const latestSeenUpdatedAtRef = useRef<string | null>(null);
   const serverClockOffsetMsRef = useRef(0);
   const isDeltaSyncingRef = useRef(false);
   const matchesActiveFilterRef = useRef<(attendant: Types.Attendant) => boolean>(() => true);
   const onStatsChangeRef = useRef(onStatsChange);

   useEffect(() => {
      setState(resolveLuckyDrawQrCheckInMode(gameConfig), 'qrCheckInMode');
   }, [gameConfig, setState]);

   useEffect(() => {
      isSoundEnabledRef.current = state.isSoundEnabled;
   }, [state.isSoundEnabled]);

   useEffect(() => {
      onStatsChangeRef.current = onStatsChange;
   }, [onStatsChange]);

   useEffect(() => {
      onStatsChangeRef.current?.({
         checkedInCount: state.checkedInCount,
         totalCount: state.totalCount,
         isRealtimeConnected: state.isRealtimeConnected,
      });
   }, [state.checkedInCount, state.isRealtimeConnected, state.totalCount]);

   // Strictly uses DB server timestamps (never client Date.now()) so local clock skew cannot break delta queries
   const advanceUpdatedAtCursor = useCallback((rows: Types.Attendant[]) => {
      let nextCursor = latestSeenUpdatedAtRef.current;

      for (const row of rows) {
         nextCursor = pickNewerIsoTimestamp(nextCursor, row.updated_at ?? row.checked_in_at);
      }

      if (!nextCursor) {
         nextCursor = EPOCH_ZERO_ISO;
      }

      latestSeenUpdatedAtRef.current = nextCursor;
   }, []);

   const fetchStats = useCallback(async () => {
      if (!gameId) {
         return;
      }

      const serviceStats = await useServicesGameLuckyDrawCheckInStats({ gameId });
      if (serviceStats.error) {
         return;
      }

      setState({
         totalCount: serviceStats.data.total,
         checkedInCount: serviceStats.data.checkedIn,
      });
   }, [gameId, setState]);

   const scheduleStatsReconcile = useCallback(() => {
      if (statsDebounceRef.current !== null) {
         window.clearTimeout(statsDebounceRef.current);
      }

      statsDebounceRef.current = window.setTimeout(() => {
         statsDebounceRef.current = null;
         void fetchStats();
      }, STATS_RECONCILE_DEBOUNCE_MS);
   }, [fetchStats]);

   const ingestIncomingCheckedInRows = useCallback(
      (incomingRows: Types.Attendant[], isFromInsertEvent = false) => {
         if (incomingRows.length === 0) {
            return;
         }

         advanceUpdatedAtCursor(incomingRows);

         // Compute fresh arrivals synchronously via refs BEFORE setStateRaw so notifications fire immediately
         // even when React 19 defers state updater callbacks while the browser tab is hidden / unfocused.
         let immediateFreshArrivalsCount = 0;
         let immediateHasOlderInsertion = false;

         for (const mapped of incomingRows) {
            if (knownCheckedInIdsRef.current.has(mapped.id)) {
               continue;
            }

            const checkedInDbEpoch = mapped.checked_in_at ? Date.parse(mapped.checked_in_at) : 0;
            const isNewerThanTop =
               knownCheckedInIdsRef.current.size === 0 ||
               newestCheckedInEpochRef.current === 0 ||
               checkedInDbEpoch >= newestCheckedInEpochRef.current - 5_000;

            if (
               !isNewerThanTop &&
               hasMoreRef.current &&
               oldestCheckedInEpochRef.current > 0 &&
               checkedInDbEpoch < oldestCheckedInEpochRef.current
            ) {
               continue;
            }

            knownCheckedInIdsRef.current.add(mapped.id);

            if (checkedInDbEpoch > newestCheckedInEpochRef.current) {
               newestCheckedInEpochRef.current = checkedInDbEpoch;
            }
            if (
               checkedInDbEpoch > 0 &&
               (oldestCheckedInEpochRef.current === 0 || checkedInDbEpoch < oldestCheckedInEpochRef.current)
            ) {
               oldestCheckedInEpochRef.current = checkedInDbEpoch;
            }

            if (isNewerThanTop) {
               immediateFreshArrivalsCount += 1;
            } else {
               immediateHasOlderInsertion = true;
            }
         }

         if (immediateFreshArrivalsCount > 0 && isSoundEnabledRef.current) {
            playCheckInSound();
         }

         const clientNow = Date.now();
         let hasOlderInsertion = immediateHasOlderInsertion;
         let scrollCompensationPx = 0;

         setStateRaw((prev) => {
            const itemsMap = new Map<string, Types.Attendant>();
            for (const item of prev.items) {
               itemsMap.set(item.id, item);
            }

            const newestItem = prev.items[0];
            const oldestItem = prev.items[prev.items.length - 1];
            const newestDbEpoch = newestItem?.checked_in_at ? Date.parse(newestItem.checked_in_at) : 0;
            const oldestDbEpoch = oldestItem?.checked_in_at ? Date.parse(oldestItem.checked_in_at) : 0;
            const viewportEl = viewportRef.current;
            const isScrolledDown = Boolean(
               viewportEl && viewportEl.scrollTop > TOP_STICKY_SCROLL_THRESHOLD_PX,
            );

            let addedFreshCount = 0;
            let addedUnreadFilteredCount = 0;
            const nextFreshMap = { ...prev.freshArrivalMap };
            let didMutate = false;

            for (const mapped of incomingRows) {
               if (itemsMap.has(mapped.id)) {
                  itemsMap.set(mapped.id, mapped);
                  didMutate = true;
                  continue;
               }

               const checkedInDbEpoch = mapped.checked_in_at ? Date.parse(mapped.checked_in_at) : 0;

               // Compare DB timestamp vs DB timestamp so local OS clock skew never misclassifies new arrivals
               const isNewerThanTop =
                  prev.items.length === 0 ||
                  newestDbEpoch === 0 ||
                  checkedInDbEpoch >= newestDbEpoch - 5_000;

               if (!isNewerThanTop && prev.hasMore && oldestDbEpoch > 0 && checkedInDbEpoch < oldestDbEpoch) {
                  continue;
               }

               itemsMap.set(mapped.id, mapped);
               didMutate = true;

               if (isNewerThanTop) {
                  addedFreshCount += 1;
                  nextFreshMap[mapped.id] = clientNow;

                  if (checkedInDbEpoch > 0) {
                     serverClockOffsetMsRef.current = checkedInDbEpoch - clientNow;
                  }

                  if (isScrolledDown && matchesActiveFilterRef.current(mapped)) {
                     addedUnreadFilteredCount += 1;
                     scrollCompensationPx += getVirtualRowSlotHeight(mapped);
                  }
               } else {
                  hasOlderInsertion = true;
               }
            }

            if (!didMutate) {
               return prev;
            }

            const nextItems = Array.from(itemsMap.values()).sort(compareCheckedInDesc);

            return {
               ...prev,
               nowTick: clientNow,
               totalCount: isFromInsertEvent ? prev.totalCount + addedFreshCount : prev.totalCount,
               checkedInCount: prev.checkedInCount + addedFreshCount,
               items: nextItems,
               unreadAboveCount: prev.unreadAboveCount + addedUnreadFilteredCount,
               freshArrivalMap: addedFreshCount > 0 ? nextFreshMap : prev.freshArrivalMap,
            };
         });

         if (scrollCompensationPx > 0) {
            const delta = scrollCompensationPx;
            window.requestAnimationFrame(() => {
               if (viewportRef.current) {
                  viewportRef.current.scrollTop += delta;
               }
            });
         }

         if (hasOlderInsertion) {
            scheduleStatsReconcile();
         }
      },
      [advanceUpdatedAtCursor, scheduleStatsReconcile, setStateRaw, viewportRef],
   );

   const loadInitialFeed = useCallback(async () => {
      if (!gameId) {
         return;
      }

      const [serviceStats, serviceRecent] = await Promise.all([
         useServicesGameLuckyDrawCheckInStats({ gameId }),
         useServicesGameLuckyDrawRecentCheckIns({
            gameId,
            limit: LIVE_CHECK_IN_PAGE_SIZE,
         }),
      ]);

      if (!serviceRecent.error) {
         const initialRows = serviceRecent.data.attendants;
         knownCheckedInIdsRef.current = new Set(initialRows.map((row) => row.id));
         newestCheckedInEpochRef.current = initialRows[0]?.checked_in_at
            ? Date.parse(initialRows[0].checked_in_at)
            : 0;
         const lastInitialRow = initialRows[initialRows.length - 1];
         oldestCheckedInEpochRef.current = lastInitialRow?.checked_in_at
            ? Date.parse(lastInitialRow.checked_in_at)
            : 0;
         hasMoreRef.current = serviceRecent.data.hasMore;

         latestSeenUpdatedAtRef.current = EPOCH_ZERO_ISO;
         advanceUpdatedAtCursor(initialRows);
      }

      setStateRaw((prev) => ({
         ...prev,
         isInitialLoading: false,
         nowTick: Date.now(),
         ...(serviceStats.error
            ? {}
            : {
                 totalCount: serviceStats.data.total,
                 checkedInCount: serviceStats.data.checkedIn,
              }),
         ...(serviceRecent.error
            ? {}
            : {
                 items: serviceRecent.data.attendants,
                 hasMore: serviceRecent.data.hasMore,
              }),
      }));
   }, [advanceUpdatedAtCursor, gameId, setStateRaw]);

   useImperativeHandle(
      ref,
      () => ({
         manualRefresh: async () => {
            await loadInitialFeed();
         },
      }),
      [loadInitialFeed],
   );

   useEffect(() => {
      void loadInitialFeed();
   }, [loadInitialFeed]);

   useEffect(() => {
      const intervalId = window.setInterval(() => {
         const now = Date.now();
         setStateRaw((prev) => {
            const activeFreshMap: Record<string, number> = {};
            let hasRemovedStaleFresh = false;

            for (const [attendantId, arrivedAt] of Object.entries(prev.freshArrivalMap)) {
               if (now - arrivedAt < NEW_ARRIVAL_HIGHLIGHT_MS) {
                  activeFreshMap[attendantId] = arrivedAt;
               } else {
                  hasRemovedStaleFresh = true;
               }
            }

            return {
               ...prev,
               nowTick: now,
               freshArrivalMap: hasRemovedStaleFresh ? activeFreshMap : prev.freshArrivalMap,
            };
         });
      }, RELATIVE_TIME_TICK_MS);

      return () => {
         window.clearInterval(intervalId);
      };
   }, [setStateRaw]);

   useEffect(() => {
      const viewport = viewportRef.current;
      if (!viewport || typeof ResizeObserver === 'undefined') {
         return;
      }

      const observer = new ResizeObserver((entries) => {
         const height = entries[0]?.contentRect.height;
         if (height && height > 40) {
            setState(Math.round(height), 'viewportHeight');
         }
      });

      observer.observe(viewport);

      return () => {
         observer.disconnect();
      };
   }, [isActive, setState, viewportRef]);

   const normalizedKeyword = useMemo(
      () => normalizeVietnameseSearch(state.searchKeyword),
      [state.searchKeyword],
   );

   const matchesFilter = useCallback(
      (attendant: Types.Attendant): boolean => {
         if (state.methodFilter !== 'ALL' && attendant.check_in_method !== state.methodFilter) {
            return false;
         }

         if (
            state.onlyHasRepresentative &&
            !attendant.representative?.trim() &&
            !attendant.representative_phone?.trim()
         ) {
            return false;
         }

         if (state.onlyAccommodation && !attendant.accommodation) {
            return false;
         }

         if (state.onlyHasSale && !attendant.sale_in_charge?.trim()) {
            return false;
         }

         if (!normalizedKeyword) {
            return true;
         }

         const haystack = normalizeVietnameseSearch(
            [
               attendant.salutation,
               attendant.full_name,
               attendant.ticket_code,
               attendant.company_name,
               attendant.group_name,
               attendant.department,
               attendant.representative_salutation,
               attendant.representative,
               attendant.representative_phone,
               attendant.sale_in_charge,
            ]
               .filter(Boolean)
               .join(' '),
         );

         return haystack.includes(normalizedKeyword);
      },
      [
         normalizedKeyword,
         state.methodFilter,
         state.onlyAccommodation,
         state.onlyHasRepresentative,
         state.onlyHasSale,
      ],
   );

   useEffect(() => {
      matchesActiveFilterRef.current = matchesFilter;
   }, [matchesFilter]);

   // 1. Instant WebSocket Realtime subscription (Strict-Mode safe + explicit JWT auth sync)
   useEffect(() => {
      if (!gameId) {
         return;
      }

      let isCancelled = false;
      let activeChannel: ReturnType<typeof supabase.channel> | null = null;

      const connectRealtime = async () => {
         const { data: sessionData } = await supabase.auth.getSession();
         if (isCancelled) {
            return;
         }

         if (sessionData.session?.access_token) {
            supabase.realtime.setAuth(sessionData.session.access_token);
         }

         liveChannelInstanceSeq += 1;
         const uniqueTopic = `lucky-draw-admin-checkin:${gameId}:${liveChannelInstanceSeq}`;

         const channel = supabase
            .channel(uniqueTopic)
            .on(
               'postgres_changes',
               {
                  event: '*',
                  schema: 'public',
                  table: 'lucky_draw_attendants',
                  filter: `game_id=eq.${gameId}`,
               },
               (payload) => {
                  if (isCancelled) {
                     return;
                  }

                  if (payload.eventType === 'DELETE') {
                     const oldRecord = payload.old as Record<string, unknown> | undefined;
                     const deletedId = typeof oldRecord?.id === 'string' ? oldRecord.id : '';
                     if (!deletedId) {
                        return;
                     }

                     knownCheckedInIdsRef.current.delete(deletedId);
                     setStateRaw((prev) => ({
                        ...prev,
                        items: prev.items.filter((item) => item.id !== deletedId),
                     }));
                     scheduleStatsReconcile();
                     return;
                  }

                  const newRecord = payload.new as Record<string, unknown> | undefined;
                  if (!newRecord) {
                     return;
                  }

                  const rowId = typeof newRecord.id === 'string' ? newRecord.id : '';
                  if (!rowId) {
                     return;
                  }

                  const isCheckedIn = Boolean(newRecord.is_checked_in);

                  if (!isCheckedIn) {
                     if (payload.eventType === 'INSERT') {
                        setStateRaw((prev) => ({
                           ...prev,
                           totalCount: prev.totalCount + 1,
                        }));
                        return;
                     }

                     knownCheckedInIdsRef.current.delete(rowId);
                     setStateRaw((prev) => {
                        if (!prev.items.some((item) => item.id === rowId)) {
                           return prev;
                        }

                        const nextFresh = { ...prev.freshArrivalMap };
                        delete nextFresh[rowId];

                        return {
                           ...prev,
                           items: prev.items.filter((item) => item.id !== rowId),
                           freshArrivalMap: nextFresh,
                        };
                     });
                     scheduleStatsReconcile();
                     return;
                  }

                  const mapped = mapRealtimeRecordToAttendant(newRecord);
                  if (!mapped) {
                     return;
                  }

                  ingestIncomingCheckedInRows([mapped], payload.eventType === 'INSERT');
               },
            )
            .subscribe((status) => {
               if (!isCancelled && status === 'SUBSCRIBED') {
                  setState(true, 'isRealtimeConnected');
               }
            });

         activeChannel = channel;
      };

      void connectRealtime();

      const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
         if (session?.access_token) {
            supabase.realtime.setAuth(session.access_token);
         }
      });

      return () => {
         isCancelled = true;
         authListener.subscription.unsubscribe();
         if (statsDebounceRef.current !== null) {
            window.clearTimeout(statsDebounceRef.current);
            statsDebounceRef.current = null;
         }
         if (activeChannel) {
            void supabase.removeChannel(activeChannel);
            activeChannel = null;
         }
      };
   }, [gameId, ingestIncomingCheckedInRows, scheduleStatsReconcile, setState, setStateRaw]);

   // 2. Lightweight 3s delta sync (keeps live updates working even if supabase_realtime publication isn't enabled yet)
   useEffect(() => {
      if (!gameId) {
         return;
      }

      const runDeltaSync = async () => {
         const isTabHidden = typeof document !== 'undefined' && document.visibilityState === 'hidden';

         // Keep background delta sync active whenever audio notifications are turned ON so check-in alerts
         // still ring promptly while the user is in another browser tab or another application.
         if (isDeltaSyncingRef.current || (isTabHidden && !isSoundEnabledRef.current)) {
            return;
         }

         const sinceCursor = latestSeenUpdatedAtRef.current;
         if (!sinceCursor) {
            return;
         }

         isDeltaSyncingRef.current = true;

         try {
            const [deltaResult, statsResult] = await Promise.all([
               useServicesGameLuckyDrawRecentCheckIns({
                  gameId,
                  limit: LIVE_CHECK_IN_PAGE_SIZE,
                  sinceUpdatedAt: sinceCursor,
               }),
               useServicesGameLuckyDrawCheckInStats({ gameId }),
            ]);

            if (!deltaResult.error) {
               setState(true, 'isRealtimeConnected');

               if (deltaResult.data.attendants.length > 0) {
                  ingestIncomingCheckedInRows(deltaResult.data.attendants, false);
               }
            }

            if (!statsResult.error) {
               setStateRaw((prev) => {
                  const statsResetDetected =
                     statsResult.data.checkedIn === 0 && prev.items.length > 0;

                  if (statsResetDetected) {
                     knownCheckedInIdsRef.current = new Set();
                     newestCheckedInEpochRef.current = 0;
                     oldestCheckedInEpochRef.current = 0;
                     hasMoreRef.current = false;
                     latestSeenUpdatedAtRef.current = EPOCH_ZERO_ISO;
                     return {
                        ...prev,
                        totalCount: statsResult.data.total,
                        checkedInCount: 0,
                        items: [],
                        hasMore: false,
                        freshArrivalMap: {},
                        unreadAboveCount: 0,
                     };
                  }

                  if (
                     prev.totalCount === statsResult.data.total &&
                     prev.checkedInCount === statsResult.data.checkedIn
                  ) {
                     return prev;
                  }

                  return {
                     ...prev,
                     totalCount: statsResult.data.total,
                     checkedInCount: statsResult.data.checkedIn,
                  };
               });
            }
         } finally {
            isDeltaSyncingRef.current = false;
         }
      };

      const intervalId = window.setInterval(() => {
         void runDeltaSync();
      }, LIVE_DELTA_SYNC_INTERVAL_MS);

      const handleVisibilityChange = () => {
         if (document.visibilityState === 'visible') {
            void runDeltaSync();
         }
      };

      document.addEventListener('visibilitychange', handleVisibilityChange);

      return () => {
         window.clearInterval(intervalId);
         document.removeEventListener('visibilitychange', handleVisibilityChange);
      };
   }, [gameId, ingestIncomingCheckedInRows, setState, setStateRaw]);

   const handleLoadMore = useCallback(async () => {
      if (!gameId || state.isLoadingMore || !state.hasMore || state.items.length === 0) {
         return;
      }

      const oldest = state.items[state.items.length - 1];
      setState(true, 'isLoadingMore');

      const serviceMore = await useServicesGameLuckyDrawRecentCheckIns({
         gameId,
         limit: LIVE_CHECK_IN_PAGE_SIZE,
         beforeCheckedInAt: oldest.checked_in_at,
         beforeId: oldest.id,
      });

      if (serviceMore.error) {
         setState(false, 'isLoadingMore');
         return;
      }

      for (const item of serviceMore.data.attendants) {
         knownCheckedInIdsRef.current.add(item.id);
         const itemEpoch = item.checked_in_at ? Date.parse(item.checked_in_at) : 0;
         if (
            itemEpoch > 0 &&
            (oldestCheckedInEpochRef.current === 0 || itemEpoch < oldestCheckedInEpochRef.current)
         ) {
            oldestCheckedInEpochRef.current = itemEpoch;
         }
      }
      hasMoreRef.current = serviceMore.data.hasMore;

      setStateRaw((prev) => {
         const existingIds = new Set(prev.items.map((item) => item.id));
         const appended = serviceMore.data.attendants.filter((item) => !existingIds.has(item.id));

         return {
            ...prev,
            isLoadingMore: false,
            items: [...prev.items, ...appended].sort(compareCheckedInDesc),
            hasMore: serviceMore.data.hasMore,
         };
      });
   }, [gameId, setState, setStateRaw, state.hasMore, state.isLoadingMore, state.items]);

   const handleViewportScroll = useCallback(
      (event: React.UIEvent<HTMLDivElement>) => {
         const nextScrollTop = event.currentTarget.scrollTop;
         setStateRaw((prev) => ({
            ...prev,
            scrollTop: nextScrollTop,
            unreadAboveCount:
               nextScrollTop <= TOP_STICKY_SCROLL_THRESHOLD_PX ? 0 : prev.unreadAboveCount,
         }));
      },
      [setStateRaw],
   );

   const handleScrollToTop = useCallback(() => {
      viewportRef.current?.scrollTo({
         top: 0,
         behavior: 'smooth',
      });
      setState(0, 'unreadAboveCount');
   }, [setState, viewportRef]);

   const handleToggleSound = useCallback(() => {
      const nextEnabled = !isSoundEnabledRef.current;
      isSoundEnabledRef.current = nextEnabled;

      if (nextEnabled) {
         unlockCheckInSound();
         playCheckInSound();
      }

      setState(nextEnabled, 'isSoundEnabled');
   }, [setState]);

   const handleResetFilters = useCallback(() => {
      setState({
         searchKeyword: '',
         methodFilter: 'ALL',
         onlyHasRepresentative: false,
         onlyAccommodation: false,
         onlyHasSale: false,
      });
   }, [setState]);

   const filteredItems = useMemo(() => {
      return state.items.filter(matchesFilter);
   }, [matchesFilter, state.items]);

   const hasActiveFilters =
      Boolean(normalizedKeyword) ||
      state.methodFilter !== 'ALL' ||
      state.onlyHasRepresentative ||
      state.onlyAccommodation ||
      state.onlyHasSale;

   const virtualWindow = useMemo(() => {
      const count = filteredItems.length;
      const offsets = new Float64Array(count + 1);

      for (let i = 0; i < count; i += 1) {
         offsets[i + 1] = offsets[i] + getVirtualRowSlotHeight(filteredItems[i]);
      }

      const totalHeight = Math.max(0, offsets[count] - (count > 0 ? VIRTUAL_ROW_GAP_PX : 0));

      if (count === 0) {
         return {
            totalHeight: 0,
            virtualItems: [] as Types.Virtual_Item[],
         };
      }

      const rawStart = findOffsetIndex(offsets, Math.max(0, state.scrollTop));
      const rawEnd = findOffsetIndex(offsets, Math.max(0, state.scrollTop + state.viewportHeight));
      const startIndex = Math.max(0, rawStart - VIRTUAL_OVERSCAN_COUNT);
      const endIndex = Math.min(count, rawEnd + VIRTUAL_OVERSCAN_COUNT + 1);

      const virtualItems: Types.Virtual_Item[] = [];

      for (let i = startIndex; i < endIndex; i += 1) {
         const attendant = filteredItems[i];
         const arrivedAt = state.freshArrivalMap[attendant.id] ?? 0;
         const isFreshArrival =
            arrivedAt > 0 && state.nowTick - arrivedAt < NEW_ARRIVAL_HIGHLIGHT_MS;

         virtualItems.push({
            attendant,
            top: offsets[i],
            height: offsets[i + 1] - offsets[i] - VIRTUAL_ROW_GAP_PX,
            isFreshArrival,
            hasExtraRow: hasExtendedAttendantRow(attendant),
         });
      }

      return {
         totalHeight,
         virtualItems,
      };
   }, [
      filteredItems,
      state.freshArrivalMap,
      state.nowTick,
      state.scrollTop,
      state.viewportHeight,
   ]);

   const formatRelativeTime = useCallback(
      (iso: string | null, attendantId?: string): string => {
         const freshClientEpoch = attendantId ? (state.freshArrivalMap[attendantId] ?? 0) : 0;
         if (freshClientEpoch > 0 && state.nowTick - freshClientEpoch < 15_000) {
            return translate('time.just_now');
         }

         if (!iso) {
            return '';
         }

         const epoch = Date.parse(iso);
         if (!Number.isFinite(epoch) || state.nowTick <= 0) {
            return '';
         }

         const effectiveNow = state.nowTick + serverClockOffsetMsRef.current;
         const diffSeconds = Math.floor((effectiveNow - epoch) / 1000);

         // Guard against uncalibrated local OS clock skew vs cloud DB server clock
         if (diffSeconds < 0 || diffSeconds > 86_400 * 30) {
            return '';
         }

         if (diffSeconds < 15) {
            return translate('time.just_now');
         }

         if (diffSeconds < 60) {
            return translate('time.seconds_ago', { count: diffSeconds });
         }

         const diffMinutes = Math.floor(diffSeconds / 60);
         if (diffMinutes < 60) {
            return translate('time.minutes_ago', { count: diffMinutes });
         }

         const diffHours = Math.floor(diffMinutes / 60);
         if (diffHours < 24) {
            return translate('time.hours_ago', { count: diffHours });
         }

         const diffDays = Math.floor(diffHours / 24);
         return translate('time.days_ago', { count: diffDays });
      },
      [state.freshArrivalMap, state.nowTick, translate],
   );

   const handleChangeQrCheckInMode = useCallback(
      async (nextMode: Types.Qr_Check_In_Mode) => {
         if (
            !canManageCheckInMode ||
            !gameId ||
            state.isUpdatingQrCheckInMode ||
            nextMode === state.qrCheckInMode
         ) {
            return;
         }

         const previousMode = state.qrCheckInMode;
         setState({
            qrCheckInMode: nextMode,
            isUpdatingQrCheckInMode: true,
         });

         const serviceUpdate = await useServicesGameUpdateCheckInMode({
            gameId,
            qrCheckInMode: nextMode,
         });

         if (serviceUpdate.error) {
            const localizedError = serviceUpdate.message.startsWith('services.')
               ? translateRoot(serviceUpdate.message)
               : serviceUpdate.message;

            setState({
               qrCheckInMode: previousMode,
               isUpdatingQrCheckInMode: false,
            });
            toast.error(localizedError);
            return;
         }

         const resolvedMode = resolveLuckyDrawQrCheckInMode(serviceUpdate.data.game.config);
         setState({
            qrCheckInMode: resolvedMode,
            isUpdatingQrCheckInMode: false,
         });
         onGameChange?.(serviceUpdate.data.game);
         toast.success(
            translate('toast.qr_mode_updated', {
               mode: translate(`qr_mode.options.${resolvedMode}`),
            }),
         );
      },
      [
         canManageCheckInMode,
         gameId,
         onGameChange,
         setState,
         state.isUpdatingQrCheckInMode,
         state.qrCheckInMode,
         translate,
         translateRoot,
      ],
   );

   const remainingCount = Math.max(0, state.totalCount - state.checkedInCount);
   const attendanceRate =
      state.totalCount > 0
         ? Math.min(100, Math.round((state.checkedInCount / state.totalCount) * 100))
         : 0;

   return {
      state,
      param: {
         className,
         canManageCheckInMode,
         qrCheckInModeOptions: QR_CHECK_IN_MODES,
         remainingCount,
         attendanceRate,
         filteredCount: filteredItems.length,
         loadedCount: state.items.length,
         hasActiveFilters,
         totalVirtualHeight: virtualWindow.totalHeight,
         virtualItems: virtualWindow.virtualItems,
      },
      func: {
         translate,
         setState,
         handleLoadMore,
         handleViewportScroll,
         handleScrollToTop,
         handleToggleSound,
         handleChangeQrCheckInMode,
         handleResetFilters,
         formatRelativeTime,
      },
   };
}
