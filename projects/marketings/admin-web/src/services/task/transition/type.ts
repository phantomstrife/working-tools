export interface Request {
   taskId: string;
   toColumnId: string;
   notes?: string | null;
   airDate?: string | null;
   reviewerId?: string | null;
   checklist?: AdminWeb.Database.TaskChecklistItem[];
   targetPosition?: number;
}

export interface Response {
   task: AdminWeb.Database.Task;
}

export type Service = (request: Request) => AdminWeb.Utilities.Trycatch.ResultAsync<Response>;
