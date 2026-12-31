import type * as LuckyDrawOverviewTypes from '@admin-web/features/game-lucky-draw/overview/type';

export type WorkspaceTab = LuckyDrawOverviewTypes.Workspace_Tab;
export type MetricsSnapshot = LuckyDrawOverviewTypes.MetricsSnapshot;
export type LuckyDrawOverviewHandle = LuckyDrawOverviewTypes.ImperativeHandle;

export interface Properties {
   company: Company;
   companies?: CompanySummary[];
   events: Events;
   role?: Account_Role | null;
   isSuperAdmin?: boolean;
}

export interface State {
   company: Company;
   events: Events;
   eventId: string;
   gameId: string;
   activeTab: WorkspaceTab;
   isMoreMenuOpen: boolean;
   targetEvent: Event | null;
   targetGame: Game | null;
   isDeletingEvent: boolean;
   isDeletingGame: boolean;
   metrics: MetricsSnapshot;
}

export type Account_Role = AdminWeb.Database.Account_Role;
export type Company = AdminWeb.Database.Company;
export type CompanySummary = Pick<Company, 'id' | 'name'> & Partial<Company>;
export type Event = AdminWeb.Database.EventWithGames;
export type Events = Event[];
export type Game = AdminWeb.Database.Game;
