export type OverviewStats = AdminWeb.Features.Admin.OverviewStats;
export type StorageConfigSummary = AdminWeb.Storage.ConfigSummary;

export interface Response {
   stats: OverviewStats;
   storageSummary: StorageConfigSummary;
}

export type Service = () => AdminWeb.Utilities.Trycatch.ResultAsync<Response>;
