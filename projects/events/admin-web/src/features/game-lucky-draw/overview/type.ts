import type { Ref } from 'react';
import type * as AttendantsDatatableTypes from '@admin-web/features/game-lucky-draw/attendants-datatable/type';
import type * as LiveCheckInTypes from '@admin-web/features/game-lucky-draw/live-check-in/type';
import type * as PrizePanelTypes from '@admin-web/features/game-lucky-draw/prize-panel/type';
import type * as StaffPanelTypes from '@admin-web/features/game-lucky-draw/staff-panel/type';
import type * as StaffSearchTypes from '@admin-web/services/game/staff-search/type';

export type Workspace_Tab = 'overview' | 'guests' | 'prizes' | 'staff' | 'company';

export interface MetricsSnapshot {
   checkedInCount: number;
   totalGuestsCount: number;
   prizeCount: number;
   staffCount: number;
   isSyncing: boolean;
}

export interface ImperativeHandle {
   synchronizeData: () => Promise<void>;
   openResetModal: () => void;
}

export interface Properties {
   ref?: Ref<ImperativeHandle>;
   game: Game;
   activeTab: Workspace_Tab;
   onSelectTab: (tab: Workspace_Tab) => void;
   onMetricsChange?: (metrics: MetricsSnapshot) => void;
   onGameChange?: (updatedGame: Game) => void;
   role?: Account_Role | null;
   isSuperAdmin?: boolean;
}

export interface State {
   loading: boolean;
   prizes: GameLuckyDrawPrize[];
   prizeCount: number;
   staffPreview: StaffMember[];
   staffCount: number;
   liveCheckedInCount: number;
   liveTotalCount: number;
   isLiveConnected: boolean;
}

export interface PanelRefs {
   attendants: React.RefObject<AttendantsDatatableHandle | null>;
   liveCheckIn: React.RefObject<LiveCheckInHandle | null>;
   prizes: React.RefObject<PrizePanelHandle | null>;
   staff: React.RefObject<StaffPanelHandle | null>;
}

export type Account_Role = AdminWeb.Database.Account_Role;
export type Game = AdminWeb.Database.Game;
export type GameLuckyDrawPrize = AdminWeb.Database.GameLuckyDrawPrize;
export type StaffMember = StaffSearchTypes.StaffMember;
export type AttendantsDatatableHandle = AttendantsDatatableTypes.ImperativeHandle;
export type LiveCheckInHandle = LiveCheckInTypes.ImperativeHandle;
export type LiveStatsSnapshot = LiveCheckInTypes.Live_Stats_Snapshot;
export type PrizePanelHandle = PrizePanelTypes.ImperativeHandle;
export type StaffPanelHandle = StaffPanelTypes.ImperativeHandle;
