export type OverviewStats = AdminWeb.Features.Admin.OverviewStats;

export interface Response {
   stats: OverviewStats;
}

export type Service = () => AdminWeb.Utilities.Trycatch.ResultAsync<Response>;
