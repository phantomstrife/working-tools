export interface Response {
   created: boolean;
   bucket: string;
   health: AdminWeb.Storage.HealthStatus;
}

export type Service = () => AdminWeb.Utilities.Trycatch.ResultAsync<Response>;
