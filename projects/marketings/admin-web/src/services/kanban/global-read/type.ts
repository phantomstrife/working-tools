export type KanbanColumn = AdminWeb.Database.KanbanColumn;
export type KanbanTransition = AdminWeb.Database.KanbanTransition;
export type WorkspaceRole = AdminWeb.Database.WorkspaceRole;

export interface Response {
   columns: KanbanColumn[];
   transitions: KanbanTransition[];
   roles: WorkspaceRole[];
}

export type Service = () => AdminWeb.Utilities.Trycatch.ResultAsync<Response>;
