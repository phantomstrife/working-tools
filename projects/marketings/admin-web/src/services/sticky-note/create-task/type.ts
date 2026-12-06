export interface Request {
   stickyNoteId: string;
   assigneeId: string;
   reviewerId?: string | null;
   title: string;
   description?: string | null;
   priority?: AdminWeb.Database.Task_Priority;
   taskType?: AdminWeb.Database.Task_Type;
   estimatedHours?: number | null;
   labels?: string[];
   startDate: string;
   deadline: string;
   airDate?: string | null;
   notes?: string | null;
}

export interface Response {
   task: AdminWeb.Database.Task;
}

export type Service = (request: Request) => AdminWeb.Utilities.Trycatch.ResultAsync<Response>;
