export type TeamWithDetails = AdminWeb.Features.Admin.TeamWithDetails;
export type RosterMember = AdminWeb.Features.Admin.RosterMember;

export interface Response {
   teams: TeamWithDetails[];
   accounts: RosterMember[];
}

export type Service = () => AdminWeb.Utilities.Trycatch.ResultAsync<Response>;
