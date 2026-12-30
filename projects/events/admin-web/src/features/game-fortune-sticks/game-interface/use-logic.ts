import { useCallback, useEffect, useMemo, useRef } from 'react';
import type { ChangeEvent } from 'react';

import { useDeepState } from '@admin-web/hooks/deep-state';
import { useTranslate } from '@admin-web/locale';

import {
   AUTO_SHAKE_DURATION_MS,
   BOX_SHAPE_OPTIONS,
   createMockParticipants,
   createMockPrizes,
   DEFAULT_PREVIEW_POOL_SIZE,
   DEFAULT_VISUAL_CONFIG,
   FLY_OUT_DURATION_MS,
   MAX_VISUAL_STICKS,
   pickRandomParticipants,
   resolveBoxGeometry,
   resolveEffectiveAttendeeName,
   resolveEffectiveAttendeePhone,
   resolveGridLayoutVariant,
   resolveTicketDensity,
   SHAKE_CYCLE_MS,
   TICKETS_PER_PAGE,
   triggerFortuneFireworks,
} from './constants';
import { Fortune3DEngine } from './fortune-3d-engine';
import { FortuneSoundEngine } from './sound-engine';

import type * as Types from './type';

export function useLogic(properties: Types.Properties) {
   const {
      participants: externalParticipants,
      prizes: externalPrizes,
      selectedPrizeId,
      initialWinners,
      visualConfig,
      onRequestDraw,
      onDrawComplete,
      onPrizeChange,
   } = properties;

   const { translate } = useTranslate({
      prefix: 'features.game_fortune_sticks.interface',
   });

   const stageRef = useRef<HTMLDivElement | null>(null);
   const canvas3dRef = useRef<HTMLCanvasElement | null>(null);
   const stickFileInputRef = useRef<HTMLInputElement | null>(null);
   const boxModelFileInputRef = useRef<HTMLInputElement | null>(null);
   const boxFrontFileInputRef = useRef<HTMLInputElement | null>(null);
   const boxEmblemFileInputRef = useRef<HTMLInputElement | null>(null);
   const bgFileInputRef = useRef<HTMLInputElement | null>(null);

   const engine3dRef = useRef<Fortune3DEngine | null>(null);
   const soundEngineRef = useRef<FortuneSoundEngine | null>(null);
   const clatterIntervalRef = useRef<number | null>(null);
   const autoReleaseTimerRef = useRef<number | null>(null);
   const flyOutTimerRef = useRef<number | null>(null);
   const pendingBatchRef = useRef<Types.Winner_Record[]>([]);
   const autoTimerElapsedRef = useRef<boolean>(false);
   const backendResolvedRef = useRef<boolean>(false);
   const drawSeqRef = useRef<number>(0);
   const objectUrlsRef = useRef<string[]>([]);

   const buildPreviewLabels = useCallback(
      () => ({
         prizes: {
            special: translate('mock.prizes.special'),
            first: translate('mock.prizes.first'),
            second: translate('mock.prizes.second'),
            lucky: translate('mock.prizes.lucky'),
         },
         companies: [
            translate('mock.companies.c0'),
            translate('mock.companies.c1'),
            translate('mock.companies.c2'),
            translate('mock.companies.c3'),
         ],
         departments: [
            translate('mock.departments.d0'),
            translate('mock.departments.d1'),
            translate('mock.departments.d2'),
            translate('mock.departments.d3'),
            translate('mock.departments.d4'),
         ],
      }),
      [translate],
   );

   const initialState = useMemo<Types.State>(() => {
      const labels = buildPreviewLabels();
      const seededPrizes = externalPrizes ?? createMockPrizes(labels.prizes);
      const initialPrizeIdx = selectedPrizeId
         ? Math.max(
              0,
              seededPrizes.findIndex((item) => item.id === selectedPrizeId),
           )
         : 0;

      return {
         phase: 'IDLE',
         shakeMode: 'auto',
         drawCountInput: '1',
         selectedPrizeIndex: initialPrizeIdx,
         isMuted: false,
         isFullscreen: false,
         hideHud: false,
         showWinnersDrawer: false,
         showCustomizerDrawer: false,
         winnersPrizeFilter: 'ALL',
         revealPage: 0,
         currentBatchWinners: [],
         winnersLedger: initialWinners ?? [],
         localParticipants: createMockParticipants(DEFAULT_PREVIEW_POOL_SIZE, {
            companies: labels.companies,
            departments: labels.departments,
         }),
         localPrizes: createMockPrizes(labels.prizes),
         simulationPoolInput: String(DEFAULT_PREVIEW_POOL_SIZE),
         visual: {
            ...DEFAULT_VISUAL_CONFIG,
            boxTitleText: translate('default_box_title'),
            ...visualConfig,
         },
         isRequestingBackend: false,
      };
   }, [buildPreviewLabels, externalPrizes, initialWinners, selectedPrizeId, translate, visualConfig]);

   const [state, setState, setStateRaw] = useDeepState<Types.State>(initialState);

   const updateVisual = useCallback(
      (patch: Partial<Types.Visual_Config>) => {
         setStateRaw((prev) => ({
            ...prev,
            visual: {
               ...prev.visual,
               ...patch,
            },
         }));
      },
      [setStateRaw],
   );

   const clearActiveTimers = useCallback(() => {
      if (clatterIntervalRef.current !== null) {
         window.clearInterval(clatterIntervalRef.current);
         clatterIntervalRef.current = null;
      }

      if (autoReleaseTimerRef.current !== null) {
         window.clearTimeout(autoReleaseTimerRef.current);
         autoReleaseTimerRef.current = null;
      }

      if (flyOutTimerRef.current !== null) {
         window.clearTimeout(flyOutTimerRef.current);
         flyOutTimerRef.current = null;
      }
   }, []);

   useEffect(() => {
      soundEngineRef.current = new FortuneSoundEngine();
      const trackedUrls = objectUrlsRef.current;

      return () => {
         clearActiveTimers();
         trackedUrls.forEach((url) => URL.revokeObjectURL(url));
      };
   }, [clearActiveTimers]);

   useEffect(() => {
      const handleFullscreenChange = () => {
         setState(Boolean(document.fullscreenElement), 'isFullscreen');
      };

      document.addEventListener('fullscreenchange', handleFullscreenChange);
      return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
   }, [setState]);

   const activeParticipants = externalParticipants ?? state.localParticipants;

   const activePrizes = useMemo<Types.Prize[]>(() => {
      if (!externalPrizes) {
         return state.localPrizes;
      }

      return externalPrizes;
   }, [externalPrizes, state.localPrizes]);

   const resolvedPrizeIndex = useMemo(() => {
      if (activePrizes.length === 0) {
         return -1;
      }

      if (selectedPrizeId) {
         const foundIdx = activePrizes.findIndex((item) => item.id === selectedPrizeId);
         if (foundIdx >= 0) {
            return foundIdx;
         }
      }

      if (state.selectedPrizeIndex < 0) {
         return -1;
      }

      return Math.min(state.selectedPrizeIndex, activePrizes.length - 1);
   }, [activePrizes, selectedPrizeId, state.selectedPrizeIndex]);

   const currentPrize = resolvedPrizeIndex >= 0 ? (activePrizes[resolvedPrizeIndex] ?? null) : null;

   const wonAttendantIds = useMemo(
      () => new Set(state.winnersLedger.map((item) => item.attendantId)),
      [state.winnersLedger],
   );

   const eligiblePool = useMemo(
      () =>
         activeParticipants.filter(
            (participant) => participant.isDrawEligible && !participant.hasWon && !wonAttendantIds.has(participant.id),
         ),
      [activeParticipants, wonAttendantIds],
   );

   const maxDrawable = useMemo(() => {
      if (currentPrize) {
         return Math.max(0, Math.min(eligiblePool.length, currentPrize.remainingQuantity));
      }

      return eligiblePool.length;
   }, [currentPrize, eligiblePool.length]);

   const effectiveDrawCount = useMemo(() => {
      if (maxDrawable <= 0) {
         return 0;
      }

      const parsed = Number.parseInt(state.drawCountInput, 10);
      if (!Number.isFinite(parsed) || parsed < 1) {
         return 1;
      }

      return Math.min(maxDrawable, parsed);
   }, [maxDrawable, state.drawCountInput]);

   const visualStickCount = Math.min(MAX_VISUAL_STICKS, eligiblePool.length);
   const isPoolCapped = eligiblePool.length > MAX_VISUAL_STICKS;

   const boxGeometry = useMemo(() => resolveBoxGeometry(state.visual), [state.visual]);

   const risingCountFor3D =
      state.phase === 'FLYING_OUT' ? state.currentBatchWinners.length : Math.max(1, effectiveDrawCount);

   // Mount Three.js 3D WebGL Engine once on canvas mount
   useEffect(() => {
      const canvas = canvas3dRef.current;
      if (!canvas) {
         return;
      }

      const engine = new Fortune3DEngine(canvas);
      engine3dRef.current = engine;

      return () => {
         engine.dispose();
         engine3dRef.current = null;
      };
   }, []);

   // Synchronize live React state & customization settings into the 3D scene
   useEffect(() => {
      engine3dRef.current?.sync({
         phase: state.phase,
         shakeMode: state.shakeMode,
         visualStickCount,
         risingStickCount: risingCountFor3D,
         mouthWidthPercent: boxGeometry.mouthWidthPercent,
         visual: state.visual,
      });
   }, [
      boxGeometry.mouthWidthPercent,
      risingCountFor3D,
      state.phase,
      state.shakeMode,
      state.visual,
      visualStickCount,
   ]);

   const releaseWinningSticks = useCallback(
      (expectedSeq: number) => {
         if (expectedSeq !== drawSeqRef.current) {
            return;
         }

         const batch = pendingBatchRef.current;
         if (batch.length === 0) {
            clearActiveTimers();
            setState({
               phase: 'IDLE',
               isRequestingBackend: false,
            });
            return;
         }

         if (clatterIntervalRef.current !== null) {
            window.clearInterval(clatterIntervalRef.current);
            clatterIntervalRef.current = null;
         }

         soundEngineRef.current?.playSticksLaunch(batch.length);

         const updatedLocalPrizes = currentPrize
            ? state.localPrizes.map((prize) =>
                 prize.id === currentPrize.id
                    ? {
                         ...prize,
                         remainingQuantity: Math.max(0, prize.remainingQuantity - batch.length),
                      }
                    : prize,
              )
            : state.localPrizes;

         setState({
            phase: 'FLYING_OUT',
            isRequestingBackend: false,
            revealPage: 0,
            currentBatchWinners: batch,
            winnersLedger: [...batch, ...state.winnersLedger],
            localPrizes: updatedLocalPrizes,
         });

         flyOutTimerRef.current = window.setTimeout(() => {
            flyOutTimerRef.current = null;
            if (expectedSeq !== drawSeqRef.current) {
               return;
            }

            setState('REVEALED', 'phase');
            soundEngineRef.current?.playFestiveWin();
            triggerFortuneFireworks();
            onDrawComplete?.(batch, currentPrize);
         }, FLY_OUT_DURATION_MS);
      },
      [clearActiveTimers, currentPrize, onDrawComplete, setState, state.localPrizes, state.winnersLedger],
   );

   const handleStartShake = useCallback(async () => {
      if (state.phase !== 'IDLE' || state.isRequestingBackend || effectiveDrawCount <= 0) {
         return;
      }

      clearActiveTimers();
      drawSeqRef.current += 1;
      const currentSeq = drawSeqRef.current;

      pendingBatchRef.current = [];
      autoTimerElapsedRef.current = false;
      backendResolvedRef.current = false;

      const normalizedCount = String(effectiveDrawCount);

      setState({
         phase: 'SHAKING',
         drawCountInput: normalizedCount,
         showCustomizerDrawer: false,
         isRequestingBackend: Boolean(onRequestDraw),
      });

      soundEngineRef.current?.playShakeCycle(1);
      clatterIntervalRef.current = window.setInterval(() => {
         soundEngineRef.current?.playShakeCycle(0.96);
      }, SHAKE_CYCLE_MS);

      if (state.shakeMode === 'auto') {
         autoReleaseTimerRef.current = window.setTimeout(() => {
            autoReleaseTimerRef.current = null;
            if (currentSeq !== drawSeqRef.current) {
               return;
            }

            autoTimerElapsedRef.current = true;
            if (backendResolvedRef.current) {
               releaseWinningSticks(currentSeq);
            }
         }, AUTO_SHAKE_DURATION_MS);
      }

      let pickedParticipants: Types.Participant[] = [];

      if (onRequestDraw) {
         try {
            pickedParticipants = await onRequestDraw({
               count: effectiveDrawCount,
               prizeId: currentPrize?.id ?? null,
               excludeParticipantIds: Array.from(wonAttendantIds),
            });
         } catch {
            if (currentSeq === drawSeqRef.current) {
               clearActiveTimers();
               setState({
                  phase: 'IDLE',
                  isRequestingBackend: false,
               });
            }
            return;
         }
      } else {
         pickedParticipants = pickRandomParticipants(eligiblePool, effectiveDrawCount);
      }

      if (currentSeq !== drawSeqRef.current) {
         return;
      }

      const wonTimestamp = new Date().toISOString();
      const batchRecords: Types.Winner_Record[] = pickedParticipants.map((person, idx) => ({
         id: `fortune-win-${currentSeq}-${idx}-${person.id}`,
         prizeId: currentPrize?.id ?? null,
         prizeName: currentPrize?.name ?? null,
         attendantId: person.id,
         ticketCode: person.ticketCode,
         salutation: person.salutation,
         name: person.name,
         phone: person.phone,
         representativeSalutation: person.representativeSalutation,
         representative: person.representative,
         representativePhone: person.representativePhone,
         companyName: person.companyName,
         department: person.department,
         wonAt: wonTimestamp,
      }));

      pendingBatchRef.current = batchRecords;
      backendResolvedRef.current = true;
      setState(false, 'isRequestingBackend');

      if (state.shakeMode === 'auto' && autoTimerElapsedRef.current) {
         releaseWinningSticks(currentSeq);
      }
   }, [
      clearActiveTimers,
      currentPrize,
      effectiveDrawCount,
      eligiblePool,
      onRequestDraw,
      releaseWinningSticks,
      setState,
      state.isRequestingBackend,
      state.phase,
      state.shakeMode,
      wonAttendantIds,
   ]);

   const handleManualRelease = useCallback(() => {
      if (state.phase !== 'SHAKING' || state.shakeMode !== 'manual' || !backendResolvedRef.current) {
         return;
      }

      releaseWinningSticks(drawSeqRef.current);
   }, [releaseWinningSticks, state.phase, state.shakeMode]);

   const handlePrimaryAction = useCallback(() => {
      if (state.phase === 'IDLE') {
         void handleStartShake();
         return;
      }

      if (state.phase === 'SHAKING' && state.shakeMode === 'manual') {
         handleManualRelease();
      }
   }, [handleManualRelease, handleStartShake, state.phase, state.shakeMode]);

   const handleCloseReveal = useCallback(() => {
      if (state.phase !== 'REVEALED') {
         return;
      }

      const nextRemainingPool = eligiblePool.length;
      const nextPrizeCap = currentPrize ? currentPrize.remainingQuantity : nextRemainingPool;
      const nextMax = Math.max(0, Math.min(nextRemainingPool, nextPrizeCap));
      const currentInputNum = Number.parseInt(state.drawCountInput, 10) || 1;
      const clampedNextInput = nextMax > 0 ? String(Math.min(currentInputNum, nextMax)) : '1';

      setState({
         phase: 'IDLE',
         revealPage: 0,
         drawCountInput: clampedNextInput,
      });
   }, [currentPrize, eligiblePool.length, setState, state.drawCountInput, state.phase]);

   const handleToggleFullscreen = useCallback(async () => {
      try {
         if (document.fullscreenElement) {
            await document.exitFullscreen();
         } else if (stageRef.current) {
            await stageRef.current.requestFullscreen();
         } else {
            await document.documentElement.requestFullscreen();
         }
      } catch {
         // Ignore restricted fullscreen context errors
      }
   }, []);

   const handleResetCamera = useCallback(() => {
      engine3dRef.current?.resetCamera();
   }, []);

   const handleToggleMute = useCallback(() => {
      const nextMuted = !state.isMuted;
      if (soundEngineRef.current) {
         soundEngineRef.current.muted = nextMuted;
      }
      setState(nextMuted, 'isMuted');
   }, [setState, state.isMuted]);

   const handleCyclePrize = useCallback(
      (direction: 'next' | 'prev') => {
         if (state.phase !== 'IDLE' || activePrizes.length <= 1) {
            return;
         }

         const baseIdx = resolvedPrizeIndex < 0 ? 0 : resolvedPrizeIndex;
         const delta = direction === 'next' ? 1 : -1;
         const nextIdx = (baseIdx + delta + activePrizes.length) % activePrizes.length;
         const nextPrize = activePrizes[nextIdx];

         setState(nextIdx, 'selectedPrizeIndex');
         if (nextPrize) {
            onPrizeChange?.(nextPrize.id);
         }
      },
      [activePrizes, onPrizeChange, resolvedPrizeIndex, setState, state.phase],
   );

   const totalRevealPages = Math.max(1, Math.ceil(state.currentBatchWinners.length / TICKETS_PER_PAGE));
   const safeRevealPage = Math.min(state.revealPage, totalRevealPages - 1);

   useEffect(() => {
      const handleKeyDown = (event: KeyboardEvent) => {
         const target = event.target;
         if (
            target instanceof HTMLElement &&
            (target.tagName === 'INPUT' ||
               target.tagName === 'SELECT' ||
               target.tagName === 'TEXTAREA' ||
               target.isContentEditable)
         ) {
            return;
         }

         const hasModifier = event.ctrlKey || event.metaKey || event.shiftKey;

         if (event.code === 'Escape') {
            if (state.phase === 'REVEALED') {
               event.preventDefault();
               handleCloseReveal();
            } else if (state.showCustomizerDrawer) {
               event.preventDefault();
               setState(false, 'showCustomizerDrawer');
            } else if (state.showWinnersDrawer) {
               event.preventDefault();
               setState(false, 'showWinnersDrawer');
            }
            return;
         }

         if (hasModifier && event.code === 'Space') {
            if (event.repeat) {
               return;
            }
            event.preventDefault();

            if (state.phase === 'REVEALED') {
               handleCloseReveal();
            } else {
               handlePrimaryAction();
            }
            return;
         }

         if (hasModifier && event.code === 'KeyW') {
            event.preventDefault();
            setState(!state.showWinnersDrawer, 'showWinnersDrawer');
            return;
         }

         if (hasModifier && event.code === 'KeyH') {
            event.preventDefault();
            setState(!state.hideHud, 'hideHud');
            return;
         }

         if (hasModifier && event.code === 'KeyM') {
            event.preventDefault();
            handleToggleMute();
            return;
         }

         if (hasModifier && event.code === 'KeyF') {
            event.preventDefault();
            void handleToggleFullscreen();
            return;
         }

         if (!hasModifier && !event.altKey) {
            if (state.phase === 'REVEALED' && totalRevealPages > 1) {
               if (event.code === 'ArrowRight') {
                  event.preventDefault();
                  setState(Math.min(totalRevealPages - 1, safeRevealPage + 1), 'revealPage');
               } else if (event.code === 'ArrowLeft') {
                  event.preventDefault();
                  setState(Math.max(0, safeRevealPage - 1), 'revealPage');
               }
               return;
            }

            if (state.phase === 'IDLE') {
               if (event.code === 'ArrowRight' || event.code === 'ArrowDown') {
                  if (!event.repeat) {
                     event.preventDefault();
                     handleCyclePrize('next');
                  }
               } else if (event.code === 'ArrowLeft' || event.code === 'ArrowUp') {
                  if (!event.repeat) {
                     event.preventDefault();
                     handleCyclePrize('prev');
                  }
               }
            }
         }
      };

      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
   }, [
      handleCloseReveal,
      handleCyclePrize,
      handlePrimaryAction,
      handleToggleFullscreen,
      handleToggleMute,
      safeRevealPage,
      setState,
      state.hideHud,
      state.phase,
      state.showCustomizerDrawer,
      state.showWinnersDrawer,
      totalRevealPages,
   ]);

   const handlePrizeSelectChange = useCallback(
      (event: ChangeEvent<HTMLSelectElement>) => {
         const val = event.target.value;
         if (val === 'NONE') {
            setState(-1, 'selectedPrizeIndex');
            return;
         }

         const idx = Number.parseInt(val, 10);
         if (Number.isFinite(idx) && idx >= 0 && idx < activePrizes.length) {
            setState(idx, 'selectedPrizeIndex');
            const pickedPrize = activePrizes[idx];
            if (pickedPrize) {
               onPrizeChange?.(pickedPrize.id);
            }
         }
      },
      [activePrizes, onPrizeChange, setState],
   );

   const handleDrawCountChange = useCallback(
      (event: ChangeEvent<HTMLInputElement>) => {
         const raw = event.target.value;
         if (raw === '') {
            setState('', 'drawCountInput');
            return;
         }

         const digitsOnly = raw.replace(/[^\d]/g, '');
         setState(digitsOnly, 'drawCountInput');
      },
      [setState],
   );

   const handleDrawCountBlur = useCallback(() => {
      if (maxDrawable <= 0) {
         setState('1', 'drawCountInput');
         return;
      }

      setState(String(effectiveDrawCount), 'drawCountInput');
   }, [effectiveDrawCount, maxDrawable, setState]);

   const handleSetShakeMode = useCallback(
      (mode: Types.Shake_Mode) => {
         if (state.phase !== 'IDLE') {
            return;
         }
         setState(mode, 'shakeMode');
      },
      [setState, state.phase],
   );

   const createLocalAssetUrl = useCallback((file: File): string => {
      const url = URL.createObjectURL(file);
      objectUrlsRef.current.push(url);
      return url;
   }, []);

   const handleStickFileUpload = useCallback(
      (event: ChangeEvent<HTMLInputElement>) => {
         const file = event.target.files?.[0];
         if (!file) {
            return;
         }

         const url = createLocalAssetUrl(file);
         updateVisual({ stickImageUrl: url });
         event.target.value = '';
      },
      [createLocalAssetUrl, updateVisual],
   );

   const handleBoxModelFileUpload = useCallback(
      (event: ChangeEvent<HTMLInputElement>) => {
         const file = event.target.files?.[0];
         if (!file) {
            return;
         }

         const url = createLocalAssetUrl(file);
         updateVisual({
            boxShape: 'custom_model_3d',
            boxModel3dUrl: url,
         });
         event.target.value = '';
      },
      [createLocalAssetUrl, updateVisual],
   );

   const handleBoxFrontFileUpload = useCallback(
      (event: ChangeEvent<HTMLInputElement>) => {
         const file = event.target.files?.[0];
         if (!file) {
            return;
         }

         const url = createLocalAssetUrl(file);
         updateVisual({
            boxShape: 'custom_image',
            boxFrontImageUrl: url,
         });
         event.target.value = '';
      },
      [createLocalAssetUrl, updateVisual],
   );

   const handleBoxEmblemFileUpload = useCallback(
      (event: ChangeEvent<HTMLInputElement>) => {
         const file = event.target.files?.[0];
         if (!file) {
            return;
         }

         const url = createLocalAssetUrl(file);
         updateVisual({ boxEmblemImageUrl: url });
         event.target.value = '';
      },
      [createLocalAssetUrl, updateVisual],
   );

   const handleBgFileUpload = useCallback(
      (event: ChangeEvent<HTMLInputElement>) => {
         const file = event.target.files?.[0];
         if (!file) {
            return;
         }

         const url = createLocalAssetUrl(file);
         updateVisual({ backgroundImageUrl: url });
         event.target.value = '';
      },
      [createLocalAssetUrl, updateVisual],
   );

   const handleApplySimulationPool = useCallback(() => {
      clearActiveTimers();
      drawSeqRef.current += 1;

      const parsed = Number.parseInt(state.simulationPoolInput, 10);
      const safeCount = Number.isFinite(parsed) ? Math.min(2000, Math.max(1, parsed)) : DEFAULT_PREVIEW_POOL_SIZE;
      const labels = buildPreviewLabels();

      setState({
         phase: 'IDLE',
         isRequestingBackend: false,
         revealPage: 0,
         currentBatchWinners: [],
         winnersLedger: [],
         simulationPoolInput: String(safeCount),
         localParticipants: createMockParticipants(safeCount, {
            companies: labels.companies,
            departments: labels.departments,
         }),
         localPrizes: createMockPrizes(labels.prizes),
      });
   }, [buildPreviewLabels, clearActiveTimers, setState, state.simulationPoolInput]);

   const handleResetWinnersOnly = useCallback(() => {
      clearActiveTimers();
      drawSeqRef.current += 1;
      const labels = buildPreviewLabels();

      setState({
         phase: 'IDLE',
         isRequestingBackend: false,
         revealPage: 0,
         currentBatchWinners: [],
         winnersLedger: [],
         localPrizes: createMockPrizes(labels.prizes),
      });
   }, [buildPreviewLabels, clearActiveTimers, setState]);

   const ticketDensity = useMemo(
      () => resolveTicketDensity(state.currentBatchWinners.length),
      [state.currentBatchWinners.length],
   );

   const visibleTicketCards = useMemo<Types.Ticket_Card_View[]>(() => {
      const startIdx = safeRevealPage * TICKETS_PER_PAGE;
      const slice = state.currentBatchWinners.slice(startIdx, startIdx + TICKETS_PER_PAGE);
      const showMetadata = ticketDensity !== 'compact';

      return slice.map((winner, offset) => {
         const displayName = resolveEffectiveAttendeeName(winner);
         const phone = resolveEffectiveAttendeePhone(winner);
         const metaParts = [winner.companyName?.trim(), winner.department?.trim()].filter(Boolean);

         return {
            id: winner.id,
            orderNumber: startIdx + offset + 1,
            ticketCode: winner.ticketCode,
            displayName,
            subtitle: showMetadata ? metaParts.join(' • ') : '',
            phone: ticketDensity === 'hero' ? phone : '',
            isCompactName: displayName.length > 20,
         };
      });
   }, [safeRevealPage, state.currentBatchWinners, ticketDensity]);

   const gridLayoutVariant = useMemo(
      () => resolveGridLayoutVariant(visibleTicketCards.length),
      [visibleTicketCards.length],
   );

   const filteredLedgerWinners = useMemo(() => {
      if (state.winnersPrizeFilter === 'ALL') {
         return state.winnersLedger;
      }

      return state.winnersLedger.filter((item) => item.prizeId === state.winnersPrizeFilter);
   }, [state.winnersLedger, state.winnersPrizeFilter]);

   const statusMessage = useMemo(() => {
      if (state.phase === 'SHAKING') {
         return state.shakeMode === 'manual'
            ? translate('status.shaking_manual', { count: effectiveDrawCount })
            : translate('status.shaking_auto', { count: effectiveDrawCount });
      }

      if (state.phase === 'FLYING_OUT') {
         return translate('status.flying_out', { count: state.currentBatchWinners.length });
      }

      if (state.phase === 'REVEALED') {
         return translate('status.revealed', { count: state.currentBatchWinners.length });
      }

      if (eligiblePool.length === 0) {
         return translate('status.empty_pool');
      }

      if (currentPrize && currentPrize.remainingQuantity <= 0) {
         return translate('status.prize_done');
      }

      return translate('status.idle');
   }, [
      currentPrize,
      effectiveDrawCount,
      eligiblePool.length,
      state.currentBatchWinners.length,
      state.phase,
      state.shakeMode,
      translate,
   ]);

   const poolBadgeText = useMemo(() => {
      if (eligiblePool.length === 0) {
         return translate('pool_badge_empty');
      }

      if (isPoolCapped) {
         return translate('pool_badge_capped', {
            count: eligiblePool.length,
            visual: visualStickCount,
         });
      }

      return translate('pool_badge_exact', {
         count: eligiblePool.length,
      });
   }, [eligiblePool.length, isPoolCapped, translate, visualStickCount]);

   const isManualReadyToRelease = state.phase === 'SHAKING' && state.shakeMode === 'manual' && !state.isRequestingBackend;
   const isPrimaryDisabled =
      state.phase === 'FLYING_OUT' ||
      state.phase === 'REVEALED' ||
      state.isRequestingBackend ||
      (state.phase === 'SHAKING' && state.shakeMode === 'auto') ||
      (state.phase === 'IDLE' && maxDrawable <= 0);

   const primaryButtonLabel = useMemo(() => {
      if (state.phase === 'FLYING_OUT') {
         return translate('controls.btn_flying');
      }

      if (state.phase === 'SHAKING') {
         return state.shakeMode === 'manual'
            ? translate('controls.btn_release_manual', { count: effectiveDrawCount })
            : translate('controls.btn_shaking_auto');
      }

      if (maxDrawable <= 0) {
         return translate('controls.btn_exhausted');
      }

      return translate('controls.btn_start_draw', { count: effectiveDrawCount });
   }, [effectiveDrawCount, maxDrawable, state.phase, state.shakeMode, translate]);

   return {
      stageRef,
      canvas3dRef,
      stickFileInputRef,
      boxModelFileInputRef,
      boxFrontFileInputRef,
      boxEmblemFileInputRef,
      bgFileInputRef,
      state,
      param: {
         activePrizes,
         resolvedPrizeIndex,
         currentPrize,
         eligibleCount: eligiblePool.length,
         visualStickCount,
         maxDrawable,
         effectiveDrawCount,
         boxGeometry,
         boxShapeOptions: BOX_SHAPE_OPTIONS,
         ticketDensity,
         visibleTicketCards,
         gridLayoutVariant,
         totalRevealPages,
         safeRevealPage,
         filteredLedgerWinners,
         statusMessage,
         poolBadgeText,
         isManualReadyToRelease,
         isPrimaryDisabled,
         primaryButtonLabel,
         isStandalonePreview: !externalParticipants,
      },
      func: {
         translate,
         setState,
         updateVisual,
         resolveEffectiveAttendeeName,
         handlePrimaryAction,
         handleCloseReveal,
         handleResetCamera,
         handleToggleFullscreen,
         handleToggleMute,
         handlePrizeSelectChange,
         handleDrawCountChange,
         handleDrawCountBlur,
         handleSetShakeMode,
         handleStickFileUpload,
         handleBoxModelFileUpload,
         handleBoxFrontFileUpload,
         handleBoxEmblemFileUpload,
         handleBgFileUpload,
         handleApplySimulationPool,
         handleResetWinnersOnly,
      },
   };
}
