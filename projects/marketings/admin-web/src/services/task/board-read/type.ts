export type ViewMode = 'member' | 'leader';

export interface Request {
   mode: ViewMode;
   teamId?: string;
}

export interface Response {
   currentAccount: AdminWeb.Auth.CurrentAccount;
   teams: AdminWeb.Features.Admin.TeamLite[];
   selectedTeam: AdminWeb.Features.Admin.TeamLite | null;
   columns: AdminWeb.Features.Kanban.BoardColumn[];
   transitions: AdminWeb.Features.Kanban.EffectiveTransition[];
   tasks: AdminWeb.Features.Kanban.TaskCardItem[];
   roster: AdminWeb.Features.Submission.MemberLite[];
   stickyNotes: AdminWeb.Features.Kanban.StickyNoteLite[];
}

export type Service = (request: Request) => AdminWeb.Utilities.Trycatch.ResultAsync<Response>;
