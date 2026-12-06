export type ViewMode = 'member' | 'leader';

export interface Request {
   mode: ViewMode;
   teamId?: string;
   month?: string;
}

export interface Response {
   currentAccount: AdminWeb.Auth.CurrentAccount;
   teams: AdminWeb.Features.Admin.TeamLite[];
   selectedTeam: AdminWeb.Features.Admin.TeamLite | null;
   month: string;
   columns: AdminWeb.Features.Calendar.ColumnBadge[];
   brands: string[];
   roster: AdminWeb.Features.Submission.MemberLite[];
   tasks: AdminWeb.Features.Calendar.CalendarTaskItem[];
}

export type Service = (request: Request) => AdminWeb.Utilities.Trycatch.ResultAsync<Response>;
