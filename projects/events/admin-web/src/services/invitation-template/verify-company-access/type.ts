export interface Request {
   companyId: string;
}

export interface Response {
   role: AdminWeb.Database.Account_Role;
   companyId: string;
}

export type Service = (request: Request) => AdminWeb.Utilities.Trycatch.ResultAsync<Response>;
