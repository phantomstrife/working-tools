export interface Request {
   id: string;
   statusId: string | null;
}

export interface Response {
   stickyNote: AdminWeb.Database.StickyNote;
}

export type Service = (request: Request) => AdminWeb.Utilities.Trycatch.ResultAsync<Response>;
