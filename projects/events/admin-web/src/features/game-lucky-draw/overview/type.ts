import type * as AttendantsDatatableTypes from '@admin-web/features/game-lucky-draw/attendants-datatable/type';
import type * as LiveCheckInTypes from '@admin-web/features/game-lucky-draw/live-check-in/type';
import type * as PrizePanelTypes from '@admin-web/features/game-lucky-draw/prize-panel/type';
import type * as StaffPanelTypes from '@admin-web/features/game-lucky-draw/staff-panel/type';

export type Attendants_Workspace_Tab = 'ATTENDANTS' | 'LIVE_CHECK_IN';

export interface Properties {
   game: Game;
   role?: Account_Role | null;
   isSuperAdmin?: boolean;
}

export interface State {
   loading: boolean;
   prizeCount: number;
   staffCount: number;
   activeTab: Attendants_Workspace_Tab;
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
export type AttendantsDatatableHandle = AttendantsDatatableTypes.ImperativeHandle;
export type LiveCheckInHandle = LiveCheckInTypes.ImperativeHandle;
export type LiveStatsSnapshot = LiveCheckInTypes.Live_Stats_Snapshot;
export type PrizePanelHandle = PrizePanelTypes.ImperativeHandle;
export type StaffPanelHandle = StaffPanelTypes.ImperativeHandle;
