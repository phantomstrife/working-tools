import { useCallback, useEffect, useMemo, useRef } from 'react';
import { toast } from 'sonner';

import { useStoreModal } from '@admin-web/components/modal';
import { MODAL_ID } from '@admin-web/features/event/game-selector/constants';
import { useDeepState } from '@admin-web/hooks/deep-state';
import { useTranslate } from '@admin-web/locale';
import { useServicesEventDelete } from '@admin-web/services/event/delete';
import { useServicesGameDelete } from '@admin-web/services/game/delete';
import { useStoreAdminWorkspace } from '@admin-web/stores/admin-workspace';

import {
   INITIAL_METRICS,
   WORKSPACE_STORAGE_PREFIX,
   isValidTab,
   pickPreferredEvent,
   pickPreferredGame,
} from './constants';

import type * as Types from './type';

export function useLogic(properties: Types.Properties) {
   const { company, companies = [], events, role, isSuperAdmin = false } = properties;

   const resolvedRole = role ?? (isSuperAdmin ? 'SUPER_ADMIN' : null);
   const canResetGame = resolvedRole === 'SUPER_ADMIN' || resolvedRole === 'ADMIN';

   const moreMenuRef = useRef<HTMLDivElement>(null);
   const gameOverviewRef = useRef<Types.LuckyDrawOverviewHandle>(null);

   const modalActions = useStoreModal((store) => store.actions);
   const setWorkspace = useStoreAdminWorkspace((s) => s.setWorkspace);
   const resetWorkspace = useStoreAdminWorkspace((s) => s.resetWorkspace);

   const { translate } = useTranslate({
      prefix: 'features.event.overview',
   });

   const { translate: translateSelector } = useTranslate({
      prefix: 'features.event.game_selector',
   });

   const { translate: translateRoot } = useTranslate({
      prefix: '',
   });

   const defaultEvent = pickPreferredEvent(events);
   const defaultGame = pickPreferredGame(defaultEvent?.games ?? []);

   const [state, setState] = useDeepState<Types.State>({
      company,
      events,
      eventId: defaultEvent?.id ?? '',
      gameId: defaultGame?.id ?? '',
      activeTab: 'overview',
      isMoreMenuOpen: false,
      targetEvent: null,
      targetGame: null,
      isDeletingEvent: false,
      isDeletingGame: false,
      metrics: INITIAL_METRICS,
   });

   const persistWorkspaceUrlAndStorage = useCallback(
      (next: { tab?: Types.WorkspaceTab; eventId?: string; gameId?: string }) => {
         if (typeof window === 'undefined') {
            return;
         }

         try {
            if (next.eventId !== undefined || next.gameId !== undefined) {
               window.localStorage.setItem(
                  `${WORKSPACE_STORAGE_PREFIX}${company.id}`,
                  JSON.stringify({
                     eventId: next.eventId ?? '',
                     gameId: next.gameId ?? '',
                  }),
               );
            }

            const url = new URL(window.location.href);
            const tabVal = next.tab;
            if (tabVal) {
               if (tabVal === 'overview') {
                  url.searchParams.delete('tab');
               } else {
                  url.searchParams.set('tab', tabVal);
               }
            }
            if (next.eventId !== undefined) {
               if (next.eventId) {
                  url.searchParams.set('event', next.eventId);
               } else {
                  url.searchParams.delete('event');
               }
            }
            if (next.gameId !== undefined) {
               if (next.gameId) {
                  url.searchParams.set('game', next.gameId);
               } else {
                  url.searchParams.delete('game');
               }
            }

            window.history.replaceState(window.history.state, '', url.toString());
         } catch {
            // Ignore URL/storage errors
         }
      },
      [company.id],
   );

   // Hydrate initial tab, event, game from URL or localStorage on mount / company switch
   useEffect(() => {
      let urlTab: Types.WorkspaceTab = 'overview';
      let preferredEventId: string | null = null;
      let preferredGameId: string | null = null;

      if (typeof window !== 'undefined') {
         const params = new URLSearchParams(window.location.search);
         const rawTab = params.get('tab');
         if (isValidTab(rawTab)) {
            urlTab = rawTab;
         }
         preferredEventId = params.get('event');
         preferredGameId = params.get('game');

         if (!preferredEventId) {
            try {
               const raw = window.localStorage.getItem(`${WORKSPACE_STORAGE_PREFIX}${company.id}`);
               if (raw) {
                  const parsed = JSON.parse(raw) as { eventId?: string; gameId?: string };
                  preferredEventId = parsed.eventId ?? null;
                  preferredGameId = preferredGameId ?? parsed.gameId ?? null;
               }
            } catch {
               // Ignore
            }
         }
      }

      const resolvedEvent = pickPreferredEvent(events, preferredEventId);
      const resolvedGame = pickPreferredGame(resolvedEvent?.games ?? [], preferredGameId);

      setState({
         company,
         events,
         activeTab: urlTab,
         eventId: resolvedEvent?.id ?? '',
         gameId: resolvedGame?.id ?? '',
      });
   }, [company, events, setState]);

   const selectedEvent = useMemo(
      () => pickPreferredEvent(state.events, state.eventId),
      [state.eventId, state.events],
   );

   const games = useMemo(() => selectedEvent?.games ?? [], [selectedEvent]);

   const selectedGame = useMemo(
      () => pickPreferredGame(games, state.gameId),
      [games, state.gameId],
   );

   const handleSelectTab = useCallback(
      (tab: Types.WorkspaceTab) => {
         setState({ activeTab: tab });
         persistWorkspaceUrlAndStorage({
            tab,
            eventId: selectedEvent?.id ?? '',
            gameId: selectedGame?.id ?? '',
         });
      },
      [persistWorkspaceUrlAndStorage, selectedEvent?.id, selectedGame?.id, setState],
   );

   const handleSelectEvent = useCallback(
      (nextEventId: string) => {
         const target = state.events.find((item) => item.id === nextEventId) ?? null;
         const nextGame = pickPreferredGame(target?.games ?? []);

         setState({
            eventId: target?.id ?? '',
            gameId: nextGame?.id ?? '',
            metrics: INITIAL_METRICS,
         });
         persistWorkspaceUrlAndStorage({
            tab: state.activeTab,
            eventId: target?.id ?? '',
            gameId: nextGame?.id ?? '',
         });
      },
      [persistWorkspaceUrlAndStorage, setState, state.activeTab, state.events],
   );

   const handleSelectGame = useCallback(
      (nextGameId: string) => {
         const target = games.find((item) => item.id === nextGameId) ?? null;
         setState({
            gameId: target?.id ?? '',
            metrics: INITIAL_METRICS,
         });
         persistWorkspaceUrlAndStorage({
            tab: state.activeTab,
            eventId: selectedEvent?.id ?? '',
            gameId: target?.id ?? '',
         });
      },
      [games, persistWorkspaceUrlAndStorage, selectedEvent?.id, setState, state.activeTab],
   );

   const handleOpenCreateEvent = useCallback(() => {
      setState({ targetEvent: null, isMoreMenuOpen: false });
      modalActions.openModal(MODAL_ID.EVENT_FORM);
   }, [modalActions, setState]);

   const handleOpenEditEvent = useCallback(() => {
      if (!selectedEvent) {
         return;
      }
      setState({ targetEvent: selectedEvent, isMoreMenuOpen: false });
      modalActions.openModal(MODAL_ID.EVENT_FORM);
   }, [modalActions, selectedEvent, setState]);

   const handleOpenDeleteEvent = useCallback(() => {
      if (!selectedEvent) {
         return;
      }
      setState({ targetEvent: selectedEvent, isMoreMenuOpen: false });
      modalActions.openModal(MODAL_ID.DELETE_EVENT);
   }, [modalActions, selectedEvent, setState]);

   const handleOpenCreateGame = useCallback(() => {
      setState({ targetGame: null, isMoreMenuOpen: false });
      modalActions.openModal(MODAL_ID.GAME_FORM);
   }, [modalActions, setState]);

   const handleOpenEditGame = useCallback(() => {
      if (!selectedGame) {
         return;
      }
      setState({ targetGame: selectedGame, isMoreMenuOpen: false });
      modalActions.openModal(MODAL_ID.GAME_FORM);
   }, [modalActions, selectedGame, setState]);

   const handleOpenDeleteGame = useCallback(() => {
      if (!selectedGame) {
         return;
      }
      setState({ targetGame: selectedGame, isMoreMenuOpen: false });
      modalActions.openModal(MODAL_ID.DELETE_GAME);
   }, [modalActions, selectedGame, setState]);

   const handleOpenInvitationEditor = useCallback(() => {
      setState({ isMoreMenuOpen: false });
      modalActions.openModal(MODAL_ID.INVITATION_TEMPLATE_EDITOR);
   }, [modalActions, setState]);

   const handleOpenResetGame = useCallback(() => {
      setState({ isMoreMenuOpen: false });
      gameOverviewRef.current?.openResetModal();
   }, [setState]);

   const handleRefreshWorkspace = useCallback(() => {
      void gameOverviewRef.current?.synchronizeData();
   }, []);

   // Sync active workspace state to Header ContextSwitcher
   useEffect(() => {
      setWorkspace({
         mode: 'ADMIN_COMPANY',
         company: state.company,
         companies,
         isSuperAdmin,
         events: state.events,
         eventId: selectedEvent?.id ?? '',
         gameId: selectedGame?.id ?? '',
         onSelectEvent: handleSelectEvent,
         onSelectGame: handleSelectGame,
         onCreateEvent: handleOpenCreateEvent,
         onCreateGame: state.events.length > 0 ? handleOpenCreateGame : null,
      });
   }, [
      companies,
      handleOpenCreateEvent,
      handleOpenCreateGame,
      handleSelectEvent,
      handleSelectGame,
      isSuperAdmin,
      selectedEvent?.id,
      selectedGame?.id,
      setWorkspace,
      state.company,
      state.events,
   ]);

   useEffect(() => {
      return () => {
         resetWorkspace();
      };
   }, [resetWorkspace]);

   // Close More Actions dropdown on outside click / Escape
   useEffect(() => {
      if (!state.isMoreMenuOpen) {
         return;
      }

      const handlePointerDown = (event: MouseEvent) => {
         if (moreMenuRef.current && !moreMenuRef.current.contains(event.target as Node)) {
            setState({ isMoreMenuOpen: false });
         }
      };

      const handleKeyDown = (event: KeyboardEvent) => {
         if (event.key === 'Escape') {
            setState({ isMoreMenuOpen: false });
         }
      };

      document.addEventListener('mousedown', handlePointerDown);
      document.addEventListener('keydown', handleKeyDown);

      return () => {
         document.removeEventListener('mousedown', handlePointerDown);
         document.removeEventListener('keydown', handleKeyDown);
      };
   }, [setState, state.isMoreMenuOpen]);

   const resolveErrorMessage = useCallback(
      (message: string) => {
         return message.startsWith('services.') ? translateRoot(message) : message;
      },
      [translateRoot],
   );

   const handleEventSaved = (savedEvent: Types.Event) => {
      const exists = state.events.some((item) => item.id === savedEvent.id);

      if (exists) {
         const updatedEvents = state.events.map((item) =>
            item.id === savedEvent.id
               ? {
                    ...savedEvent,
                    games: savedEvent.games ?? item.games ?? [],
                 }
               : item,
         );

         setState({
            events: updatedEvents,
            targetEvent: null,
         });
         return;
      }

      const nextEvents = [...state.events, { ...savedEvent, games: savedEvent.games ?? [] }];
      setState({
         events: nextEvents,
         eventId: savedEvent.id,
         gameId: '',
         targetEvent: null,
         metrics: INITIAL_METRICS,
      });
      persistWorkspaceUrlAndStorage({
         tab: state.activeTab,
         eventId: savedEvent.id,
         gameId: '',
      });
   };

   const handleConfirmDeleteEvent = async () => {
      const eventToDelete = state.targetEvent ?? selectedEvent;

      if (!eventToDelete || state.isDeletingEvent) {
         return;
      }

      setState({ isDeletingEvent: true });

      const deleteResult = await useServicesEventDelete({
         id: eventToDelete.id,
      });

      if (deleteResult.error) {
         toast.error(resolveErrorMessage(deleteResult.message));
         setState({ isDeletingEvent: false });
         return;
      }

      modalActions.closeModal(MODAL_ID.DELETE_EVENT);
      toast.success(translateSelector('toast.delete_event_success'));

      const remainingEvents = state.events.filter((item) => item.id !== eventToDelete.id);
      const nextEvent = pickPreferredEvent(remainingEvents);
      const nextGame = pickPreferredGame(nextEvent?.games ?? []);

      setState({
         events: remainingEvents,
         eventId: nextEvent?.id ?? '',
         gameId: nextGame?.id ?? '',
         targetEvent: null,
         isDeletingEvent: false,
         metrics: INITIAL_METRICS,
      });
      persistWorkspaceUrlAndStorage({
         tab: state.activeTab,
         eventId: nextEvent?.id ?? '',
         gameId: nextGame?.id ?? '',
      });
   };

   const handleGameSaved = (savedGame: Types.Game) => {
      const updatedEvents = state.events.map((eventItem) => {
         const existingGames = eventItem.games || [];
         const hasGameInThisEvent = existingGames.some((item) => item.id === savedGame.id);

         if (eventItem.id === savedGame.event_id) {
            return {
               ...eventItem,
               games: hasGameInThisEvent
                  ? existingGames.map((item) => (item.id === savedGame.id ? savedGame : item))
                  : [...existingGames, savedGame],
            };
         }

         return {
            ...eventItem,
            games: existingGames.filter((item) => item.id !== savedGame.id),
         };
      });

      setState({
         events: updatedEvents,
         eventId: savedGame.event_id,
         gameId: savedGame.id,
         targetGame: null,
      });
      persistWorkspaceUrlAndStorage({
         tab: state.activeTab,
         eventId: savedGame.event_id,
         gameId: savedGame.id,
      });
   };

   const handleConfirmDeleteGame = async () => {
      const gameToDelete = state.targetGame ?? selectedGame;

      if (!gameToDelete || state.isDeletingGame) {
         return;
      }

      setState({ isDeletingGame: true });

      const deleteResult = await useServicesGameDelete({
         id: gameToDelete.id,
      });

      if (deleteResult.error) {
         toast.error(resolveErrorMessage(deleteResult.message));
         setState({ isDeletingGame: false });
         return;
      }

      modalActions.closeModal(MODAL_ID.DELETE_GAME);
      toast.success(translateSelector('toast.delete_game_success'));

      const updatedEvents = state.events.map((eventItem) => ({
         ...eventItem,
         games: (eventItem.games || []).filter((item) => item.id !== gameToDelete.id),
      }));

      const currentEvent = updatedEvents.find((item) => item.id === selectedEvent?.id) ?? null;
      const nextGame = pickPreferredGame(currentEvent?.games ?? []);

      setState({
         events: updatedEvents,
         gameId: nextGame?.id ?? '',
         targetGame: null,
         isDeletingGame: false,
         metrics: INITIAL_METRICS,
      });
      persistWorkspaceUrlAndStorage({
         tab: state.activeTab,
         eventId: currentEvent?.id ?? '',
         gameId: nextGame?.id ?? '',
      });
   };

   const handleMetricsChange = useCallback(
      (metrics: Types.MetricsSnapshot) => {
         setState({ metrics });
      },
      [setState],
   );

   const handleCompanyUpdated = useCallback(
      (updatedCompany: Types.Company) => {
         setState({ company: updatedCompany });
      },
      [setState],
   );

   return {
      moreMenuRef,
      gameOverviewRef,
      state,
      param: {
         role: resolvedRole,
         isSuperAdmin,
         canResetGame,
         company: state.company,
         events: state.events,
         games,
         selectedEvent,
         selectedGame,
         targetEvent: state.targetEvent,
         targetGame: state.targetGame,
         isDeletingEvent: state.isDeletingEvent,
         isDeletingGame: state.isDeletingGame,
      },
      func: {
         translate,
         translateSelector,
         setState,
         handleSelectTab,
         handleOpenCreateEvent,
         handleOpenEditEvent,
         handleOpenDeleteEvent,
         handleOpenCreateGame,
         handleOpenEditGame,
         handleOpenDeleteGame,
         handleOpenInvitationEditor,
         handleOpenResetGame,
         handleRefreshWorkspace,
         handleEventSaved,
         handleConfirmDeleteEvent,
         handleGameSaved,
         handleConfirmDeleteGame,
         handleMetricsChange,
         handleCompanyUpdated,
      },
   };
}
