export type KanbanColumn = AdminWeb.Database.KanbanColumn;
export type KanbanTransition = AdminWeb.Database.KanbanTransition;

export interface Response {
   columns: KanbanColumn[];
   transitions: KanbanTransition[];
}

export type Service = () => AdminWeb.Utilities.Trycatch.ResultAsync<Response>;
