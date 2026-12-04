export type AccountWithTeams = AdminWeb.Features.Admin.AccountWithTeams;
export type TeamLite = AdminWeb.Features.Admin.TeamLite;

export interface Response {
   accounts: AccountWithTeams[];
   teams: TeamLite[];
   currentAdminId: string;
}

export type Service = () => AdminWeb.Utilities.Trycatch.ResultAsync<Response>;
