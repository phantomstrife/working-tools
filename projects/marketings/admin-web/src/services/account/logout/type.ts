export interface Response {
   success: true;
}

export type Service = () => AdminWeb.Utilities.Trycatch.ResultAsync<Response>;
