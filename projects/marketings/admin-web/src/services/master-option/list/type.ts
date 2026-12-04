export type MasterOption = AdminWeb.Database.MasterOption;

export interface Response {
   options: MasterOption[];
}

export type Service = () => AdminWeb.Utilities.Trycatch.ResultAsync<Response>;
