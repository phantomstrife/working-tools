export interface Request {
   taskId: string;
   body: string;
   isTransitionNote?: boolean;
}

export interface Response {
   comment: AdminWeb.Features.Kanban.TaskCommentItem;
}

export type Service = (request: Request) => AdminWeb.Utilities.Trycatch.ResultAsync<Response>;
