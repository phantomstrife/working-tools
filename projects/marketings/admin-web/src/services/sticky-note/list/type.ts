export interface Request {
   teamId?: string;
   submissionId?: string;
}

export interface Response {
   currentAccount: AdminWeb.Auth.CurrentAccount;
   teams: AdminWeb.Features.Admin.TeamLite[];
   submissions: AdminWeb.Features.StickyNote.SubmissionLite[];
   options: AdminWeb.Features.StickyNote.MasterOptionsBundle;
   stickyNotes: AdminWeb.Features.StickyNote.StickyNoteItem[];
   teamRoster: AdminWeb.Features.StickyNote.TeamRosterMember[];
   teamInitialColumns: AdminWeb.Features.StickyNote.TeamInitialColumn[];
}

export type Service = (request?: Request) => AdminWeb.Utilities.Trycatch.ResultAsync<Response>;
