export interface Request {
   taskId: string;
}

export interface Response {
   comments: AdminWeb.Features.Kanban.TaskCommentItem[];
}

export type Service = (request: Request) => AdminWeb.Utilities.Trycatch.ResultAsync<Response>;
