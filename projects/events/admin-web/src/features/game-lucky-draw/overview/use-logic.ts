import { useCallback, useEffect } from 'react';

import { useStoreModal } from '@admin-web/components/modal';
import { MODAL_ID as EVENT_SELECTOR_MODAL_ID } from '@admin-web/features/event/game-selector/constants';
import { GAME_RESET_MODAL_ID } from '@admin-web/features/game-lucky-draw/game-reset-modal/constants';
import { useDeepState } from '@admin-web/hooks/deep-state';
import { useTranslate } from '@admin-web/locale';
import { useServicesGameLuckyDrawPrizesGet } from '@admin-web/services/game-lucky-draw/prizes-get';
import { useServicesGameGetStaff } from '@admin-web/services/game/get-staff';

import type * as Types from './type';

export function useLogic(properties: Types.Properties, refs: Types.PanelRefs) {
   const { game, role, isSuperAdmin = false } = properties;
   const resolvedRole = role ?? (isSuperAdmin ? 'SUPER_ADMIN' : null);
   const canResetGame = resolvedRole === 'SUPER_ADMIN' || resolvedRole === 'ADMIN';

   const modalActions = useStoreModal((store) => store.actions);

   const { translate } = useTranslate({
      prefix: 'features.game_luck_draw.overview',
   });

   const [state, setState] = useDeepState<Types.State>({
      loading: false,
      prizeCount: 0,
      staffCount: 0,
      activeTab: 'ATTENDANTS',
      liveCheckedInCount: 0,
      liveTotalCount: 0,
      isLiveConnected: false,
   });

   const fetchPrizes = useCallback(async () => {
      const servicesGameLuckyDrawGetPrizes = await useServicesGameLuckyDrawPrizesGet({
         id: game.id,
      });

      if (servicesGameLuckyDrawGetPrizes.error) {
         return;
      }

      const prizes = servicesGameLuckyDrawGetPrizes.data.prizes;
      const prizeCount = prizes.reduce((sum, prize) => sum + prize.remaining_quantity, 0);

      setState(prizeCount, 'prizeCount');
   }, [game.id, setState]);

   const fetchStaffs = useCallback(async () => {
      const servicesGameGetStaff = await useServicesGameGetStaff({
         id: game.id,
      });

      if (servicesGameGetStaff.error) {
         return;
      }

      const staffCount = servicesGameGetStaff.data.accounts.length;

      setState(staffCount, 'staffCount');
   }, [game.id, setState]);

   const synchronizeStats = useCallback(async () => {
      setState({
         loading: true,
      });

      await Promise.all([fetchPrizes(), fetchStaffs()]);

      setState({
         loading: false,
      });
   }, [setState, fetchPrizes, fetchStaffs]);

   const synchronizeData = useCallback(async () => {
      setState({
         loading: true,
      });

      await Promise.all([
         fetchPrizes(),
         fetchStaffs(),
         refs.attendants.current?.manualRefresh(),
         refs.liveCheckIn.current?.manualRefresh(),
         refs.prizes.current?.manualRefresh(),
         refs.staff.current?.manualRefresh(),
      ]);

      setState({
         loading: false,
      });
   }, [setState, fetchPrizes, fetchStaffs, refs]);

   const handleOpenResetModal = useCallback(() => {
      if (!canResetGame) {
         return;
      }

      modalActions.openModal(GAME_RESET_MODAL_ID);
   }, [canResetGame, modalActions]);

   const handleOpenInvitationEditor = useCallback(() => {
      modalActions.openModal(EVENT_SELECTOR_MODAL_ID.INVITATION_TEMPLATE_EDITOR);
   }, [modalActions]);

   const handleSelectTab = useCallback(
      (tab: Types.Attendants_Workspace_Tab) => {
         setState(tab, 'activeTab');
      },
      [setState],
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

   useEffect(() => void synchronizeStats(), [synchronizeStats]);

   return {
      state,
      param: {
         game,
         role: resolvedRole,
         canResetGame,
      },
      func: {
         translate,
         fetchPrizes: () => void fetchPrizes(),
         fetchStaffs: () => void fetchStaffs(),
         synchronizeData,
         handleOpenResetModal,
         handleOpenInvitationEditor,
         handleSelectTab,
         handleLiveStatsChange,
      },
   };
}
