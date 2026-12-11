export interface Request {
   companyId: string;
   templateId: string;
}

export interface Response {
   deletedId: string;
}

export type Service = (request: Request) => AdminWeb.Utilities.Trycatch.ResultAsync<Response>;
