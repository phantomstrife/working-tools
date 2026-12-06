export interface Response {
   health: AdminWeb.Storage.HealthStatus;
   summary: AdminWeb.Storage.ConfigSummary;
}

export type Service = () => AdminWeb.Utilities.Trycatch.ResultAsync<Response>;
