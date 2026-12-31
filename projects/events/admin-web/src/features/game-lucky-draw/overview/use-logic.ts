import { useCallback, useEffect, useImperativeHandle, useRef } from 'react';

import { useStoreModal } from '@admin-web/components/modal';
import { GAME_RESET_MODAL_ID } from '@admin-web/features/game-lucky-draw/game-reset-modal/constants';
import { useDeepState } from '@admin-web/hooks/deep-state';
import { useTranslate } from '@admin-web/locale';
import { useServicesGameLuckyDrawPrizesGet } from '@admin-web/services/game-lucky-draw/prizes-get';
import { useServicesGameStaffSearch } from '@admin-web/services/game/staff-search';

import type * as Types from './type';

export function useLogic(properties: Types.Properties, refs: Types.PanelRefs) {
   const { ref, game, role, isSuperAdmin = false, onMetricsChange } = properties;
   const resolvedRole = role ?? (isSuperAdmin ? 'SUPER_ADMIN' : null);
   const canResetGame = resolvedRole === 'SUPER_ADMIN' || resolvedRole === 'ADMIN';

   const modalActions = useStoreModal((store) => store.actions);

   const { translate } = useTranslate({
      prefix: 'features.game_luck_draw.overview',
   });

   const { translate: translateStaff } = useTranslate({
      prefix: 'features.lucky_draw.staff_panel',
   });

   const [state, setState] = useDeepState<Types.State>({
      loading: false,
      prizes: [],
      prizeCount: 0,
      staffPreview: [],
      staffCount: 0,
      liveCheckedInCount: 0,
      liveTotalCount: 0,
      isLiveConnected: false,
   });

   const onMetricsChangeRef = useRef(onMetricsChange);
   useEffect(() => {
      onMetricsChangeRef.current = onMetricsChange;
   }, [onMetricsChange]);

   useEffect(() => {
      onMetricsChangeRef.current?.({
         checkedInCount: state.liveCheckedInCount,
         totalGuestsCount: state.liveTotalCount,
         prizeCount: state.prizeCount,
         staffCount: state.staffCount,
         isSyncing: state.loading,
      });
   }, [
      state.liveCheckedInCount,
      state.liveTotalCount,
      state.loading,
      state.prizeCount,
      state.staffCount,
   ]);

   const fetchPrizes = useCallback(async () => {
      const result = await useServicesGameLuckyDrawPrizesGet({
         id: game.id,
      });

      if (result.error) {
         return;
      }

      const sortedPrizes = [...result.data.prizes].sort((a, b) => a.tier_order - b.tier_order);
      setState({
         prizes: sortedPrizes,
         prizeCount: sortedPrizes.length,
      });
   }, [game.id, setState]);

   const fetchStaffs = useCallback(async () => {
      const result = await useServicesGameStaffSearch({
         gameId: game.id,
         page: 1,
         pageSize: 6,
      });

      if (result.error || !result.data) {
         return;
      }

      setState({
         staffPreview: result.data.staff,
         staffCount: result.data.totalCount,
      });
   }, [game.id, setState]);

   const synchronizeStats = useCallback(async () => {
      setState({ loading: true });
      await Promise.all([fetchPrizes(), fetchStaffs()]);
      setState({ loading: false });
   }, [fetchPrizes, fetchStaffs, setState]);

   const synchronizeData = useCallback(async () => {
      setState({ loading: true });

      await Promise.all([
         fetchPrizes(),
         fetchStaffs(),
         refs.attendants.current?.manualRefresh(),
         refs.liveCheckIn.current?.manualRefresh(),
         refs.prizes.current?.manualRefresh(),
         refs.staff.current?.manualRefresh(),
      ]);

      setState({ loading: false });
   }, [fetchPrizes, fetchStaffs, refs, setState]);

   const handleOpenResetModal = useCallback(() => {
      if (!canResetGame) {
         return;
      }

      modalActions.openModal(GAME_RESET_MODAL_ID);
   }, [canResetGame, modalActions]);

   useImperativeHandle(
      ref,
      () => ({
         synchronizeData,
         openResetModal: handleOpenResetModal,
      }),
      [handleOpenResetModal, synchronizeData],
   );

   const handleLiveStatsChange = useCallback(
      (snapshot: Types.LiveStatsSnapshot) => {
         setState({
            liveCheckedInCount: snapshot.checkedInCount,
            liveTotalCount: snapshot.totalCount,
            isLiveConnected: snapshot.isRealtimeConnected,
         });
      },
      [setState],
   );

   const handleCreatePrizeFromSummary = useCallback(() => {
      refs.prizes.current?.openCreateModal();
   }, [refs.prizes]);

   const handleAssignStaffFromSummary = useCallback(() => {
      refs.staff.current?.openAssignModal();
   }, [refs.staff]);

   useEffect(() => {
      void synchronizeStats();
   }, [synchronizeStats]);

   return {
      state,
      param: {
         game,
         role: resolvedRole,
         canResetGame,
      },
      func: {
         translate,
         translateStaff,
         fetchPrizes: () => void fetchPrizes(),
         fetchStaffs: () => void fetchStaffs(),
         synchronizeData,
         handleLiveStatsChange,
         handleCreatePrizeFromSummary,
         handleAssignStaffFromSummary,
      },
   };
}
