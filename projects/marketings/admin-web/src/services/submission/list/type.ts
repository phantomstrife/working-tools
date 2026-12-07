export type ViewMode = 'member' | 'leader';

export interface Request {
   mode: ViewMode;
   teamId?: string;
}

export interface TeamMemberOption {
   teamId: string;
   account: AdminWeb.Features.Submission.MemberLite;
}

export interface Response {
   currentAccount: AdminWeb.Auth.CurrentAccount;
   teams: AdminWeb.Features.Admin.TeamLite[];
   options: AdminWeb.Features.Submission.MasterOptionsBundle;
   submissions: AdminWeb.Features.Submission.SubmissionItem[];
   teamMembers: TeamMemberOption[];
}

export type Service = (request: Request) => AdminWeb.Utilities.Trycatch.ResultAsync<Response>;
