export interface Request {
   id?: string;
   submissionId?: string | null;
   teamId: string;
   title: string;
   content?: string | null;
   contentFormatId?: string | null;
   contentDirectionRef?: string | null;
   inputDate?: string | null;
   outputRequirement?: string | null;
   deadline?: string | null;
   statusId?: string | null;
   isChecked?: boolean;
   airDate?: string | null;
   notes?: string | null;
}

export interface Response {
   stickyNote: AdminWeb.Database.StickyNote;
}

export type Service = (request: Request) => AdminWeb.Utilities.Trycatch.ResultAsync<Response>;
