export interface Request {
   id?: string;
   teamId: string;
   stickyNoteId?: string | null;
   assigneeId?: string;
   reviewerId?: string | null;
   columnId?: string;
   title?: string;
   description?: string | null;
   priority?: AdminWeb.Database.Task_Priority;
   taskType?: AdminWeb.Database.Task_Type;
   labels?: string[];
   estimatedHours?: number | null;
   checklist?: AdminWeb.Database.TaskChecklistItem[];
   startDate?: string;
   deadline?: string;
   airDate?: string | null;
   notes?: string | null;
}

export interface Response {
   task: AdminWeb.Database.Task;
}

export type Service = (request: Request) => AdminWeb.Utilities.Trycatch.ResultAsync<Response>;
