export interface Request {
   id: string;
   fullName: string;
   roleCode: string;
   isActive: boolean;
   teamIds: string[];
}

export interface Response {
   account: AdminWeb.Database.Account;
}

export type Service = (request: Request) => AdminWeb.Utilities.Trycatch.ResultAsync<Response>;
