export type AccountWithTeams = AdminWeb.Features.Admin.AccountWithTeams;
export type TeamLite = AdminWeb.Features.Admin.TeamLite;
export type WorkspaceRole = AdminWeb.Database.WorkspaceRole;

export interface Response {
   accounts: AccountWithTeams[];
   teams: TeamLite[];
   roles: WorkspaceRole[];
   currentAdminId: string;
}

export type Service = () => AdminWeb.Utilities.Trycatch.ResultAsync<Response>;
