export type AccountRole = AdminWeb.Database.Account_Role;

export interface Request {
   id: string;
   fullName: string;
   role: AccountRole;
   isActive: boolean;
   teamIds: string[];
}

export interface Response {
   account: AdminWeb.Database.Account;
}

export type Service = (request: Request) => AdminWeb.Utilities.Trycatch.ResultAsync<Response>;
