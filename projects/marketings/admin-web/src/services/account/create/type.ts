export type AccountRole = AdminWeb.Database.Account_Role;
export type ProvisionMode = 'create_password' | 'invite_email';

export interface Request {
   mode: ProvisionMode;
   email: string;
   password?: string;
   fullName: string;
   role: AccountRole;
   teamIds: string[];
}

export interface Response {
   account: AdminWeb.Database.Account;
}

export type Service = (request: Request) => AdminWeb.Utilities.Trycatch.ResultAsync<Response>;
