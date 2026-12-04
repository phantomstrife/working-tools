export interface Request {
   email: string;
   password: string;
}

export interface Response {
   role: AdminWeb.Database.Account_Role;
}

export type Service = (request: Request) => AdminWeb.Utilities.Trycatch.ResultAsync<Response>;
