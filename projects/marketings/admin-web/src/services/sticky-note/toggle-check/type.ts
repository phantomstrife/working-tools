export interface Request {
   id: string;
   isChecked: boolean;
}

export interface Response {
   stickyNote: AdminWeb.Database.StickyNote;
}

export type Service = (request: Request) => AdminWeb.Utilities.Trycatch.ResultAsync<Response>;
