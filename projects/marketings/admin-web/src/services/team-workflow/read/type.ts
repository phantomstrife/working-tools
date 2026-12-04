export type Team = AdminWeb.Database.Team;
export type KanbanColumn = AdminWeb.Database.KanbanColumn;
export type TeamKanbanColumn = AdminWeb.Database.TeamKanbanColumn;
export type KanbanTransition = AdminWeb.Database.KanbanTransition;

export interface Request {
   teamId?: string;
}

export interface Response {
   teams: Team[];
   selectedTeam: Team | null;
   globalColumns: KanbanColumn[];
   teamColumns: TeamKanbanColumn[];
   globalTransitions: KanbanTransition[];
   teamTransitions: KanbanTransition[];
}

export type Service = (request?: Request) => AdminWeb.Utilities.Trycatch.ResultAsync<Response>;
