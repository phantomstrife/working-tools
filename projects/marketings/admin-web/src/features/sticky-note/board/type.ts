export type DisplayLayout = 'board' | 'table';
export type CheckedFilter = '' | 'checked' | 'unchecked';

export type CurrentAccount = AdminWeb.Auth.CurrentAccount;
export type TeamLite = AdminWeb.Features.Admin.TeamLite;
export type OptionLite = AdminWeb.Features.Submission.OptionLite;
export type SubmissionLite = AdminWeb.Features.StickyNote.SubmissionLite;
export type StickyNoteItem = AdminWeb.Features.StickyNote.StickyNoteItem;
export type MasterOptionsBundle = AdminWeb.Features.StickyNote.MasterOptionsBundle;
export type TeamRosterMember = AdminWeb.Features.StickyNote.TeamRosterMember;
export type TeamInitialColumn = AdminWeb.Features.StickyNote.TeamInitialColumn;

export interface Properties {
   currentAccount: CurrentAccount;
   teams: TeamLite[];
   submissions: SubmissionLite[];
   options: MasterOptionsBundle;
   stickyNotes: StickyNoteItem[];
   teamRoster: TeamRosterMember[];
   teamInitialColumns: TeamInitialColumn[];
   initialTeamId?: string;
   initialSubmissionId?: string;
}

export interface StickyNoteFormValues {
   submissionId: string;
   teamId: string;
   title: string;
   content: string;
   contentFormatId: string;
   contentDirectionRef: string;
   inputDate: string;
   outputRequirement: string;
   deadline: string;
   statusId: string;
   isChecked: boolean;
   airDate: string;
   notes: string;
}

export interface SpawnTaskFormValues {
   assigneeId: string;
   reviewerId: string;
   priority: AdminWeb.Database.Task_Priority;
   taskType: AdminWeb.Database.Task_Type;
   estimatedHours: string;
   title: string;
   description: string;
   startDate: string;
   deadline: string;
   airDate: string;
   notes: string;
}

export interface StickyNoteLivePatch {
   is_checked?: boolean;
   status_id?: string | null;
}

export interface StickyNoteOverlayState {
   baseRef: StickyNoteItem[];
   patches: Record<string, StickyNoteLivePatch>;
}

export interface State {
   layout: DisplayLayout;
   search: string;
   teamFilter: string;
   submissionFilter: string;
   formatFilter: string;
   statusFilter: string;
   checkedFilter: CheckedFilter;
   editingNote: StickyNoteItem | null;
   spawningForNote: StickyNoteItem | null;
   deletingNote: StickyNoteItem | null;
   busyNoteId: string | null;
}
