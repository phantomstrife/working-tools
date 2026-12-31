export type WorkspaceMode = 'NONE' | 'ADMIN_COMPANY' | 'SUPER_ADMIN_DIRECTORY';

export type Company = AdminWeb.Database.Company;
export type CompanySummary = Pick<Company, 'id' | 'name'> & Partial<Company>;
export type Event = AdminWeb.Database.EventWithGames;
export type Game = AdminWeb.Database.Game;

export interface WorkspaceSnapshot {
   mode: WorkspaceMode;
   company?: Company | null;
   companies?: CompanySummary[];
   isSuperAdmin?: boolean;
   events?: Event[];
   eventId?: string;
   gameId?: string;
   onSelectEvent?: ((eventId: string) => void) | null;
   onSelectGame?: ((gameId: string) => void) | null;
   onCreateEvent?: (() => void) | null;
   onCreateGame?: (() => void) | null;
}

export interface Store {
   mode: WorkspaceMode;
   company: Company | null;
   companies: CompanySummary[];
   isSuperAdmin: boolean;
   events: Event[];
   eventId: string;
   gameId: string;
   onSelectEvent: ((eventId: string) => void) | null;
   onSelectGame: ((gameId: string) => void) | null;
   onCreateEvent: (() => void) | null;
   onCreateGame: (() => void) | null;
   setWorkspace: (snapshot: WorkspaceSnapshot) => void;
   resetWorkspace: () => void;
}
