export interface Request {
   id: string;
   statusId: string | null;
}

export interface Response {
   submission: AdminWeb.Database.Submission;
}

export type Service = (request: Request) => AdminWeb.Utilities.Trycatch.ResultAsync<Response>;
