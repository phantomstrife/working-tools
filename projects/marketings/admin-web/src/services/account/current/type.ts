export interface Request {
   proxyResponse?: AdminWeb.Router.Proxy_Response;
}

export type Account = AdminWeb.Database.Account;
export type Account_Role = AdminWeb.Database.Account_Role;
export type CurrentAccount = AdminWeb.Auth.CurrentAccount;
export type Response = CurrentAccount;

export type Service = (request?: Request) => AdminWeb.Utilities.Trycatch.ResultAsync<Response>;
