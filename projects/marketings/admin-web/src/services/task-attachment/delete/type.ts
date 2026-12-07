export interface Request {
   attachmentId: string;
}

export interface Response {
   id: string;
   taskId: string;
}

export type Service = (request: Request) => AdminWeb.Utilities.Trycatch.ResultAsync<Response>;
