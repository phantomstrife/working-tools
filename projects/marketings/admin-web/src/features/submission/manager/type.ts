export type ViewMode = 'member' | 'leader';
export type DisplayLayout = 'table' | 'weekly';

export type CurrentAccount = AdminWeb.Auth.CurrentAccount;
export type TeamLite = AdminWeb.Features.Admin.TeamLite;
export type MemberLite = AdminWeb.Features.Submission.MemberLite;
export type OptionLite = AdminWeb.Features.Submission.OptionLite;
export type SubmissionItem = AdminWeb.Features.Submission.SubmissionItem;
export type MasterOptionsBundle = AdminWeb.Features.Submission.MasterOptionsBundle;

export interface TeamMemberOption {
   teamId: string;
   account: MemberLite;
}

export interface Properties {
   mode: ViewMode;
   currentAccount: CurrentAccount;
   teams: TeamLite[];
   options: MasterOptionsBundle;
   submissions: SubmissionItem[];
   teamMembers: TeamMemberOption[];
   initialTeamId?: string;
}

export interface FormValues {
   teamId: string;
   memberId: string;
   eventName: string;
   eventDate: string;
   brandName: string;
   memberRoleName: string;
   submitTypeName: string;
   eventBrief: string;
   statusId: string;
}

export interface SubmissionLivePatch {
   status_id?: string | null;
}

export interface SubmissionOverlayState {
   baseRef: SubmissionItem[];
   patches: Record<string, SubmissionLivePatch>;
}

export interface State {
   layout: DisplayLayout;
   search: string;
   teamFilter: string;
   brandFilter: string;
   submitTypeFilter: string;
   statusFilter: string;
   weekFilter: string;
   editingSubmission: SubmissionItem | null;
   detailSubmission: SubmissionItem | null;
   deletingSubmission: SubmissionItem | null;
   updatingStatusId: string | null;
}

export interface WeekGroup {
   key: string;
   isoYear: number;
   weekNumber: number;
   items: SubmissionItem[];
}
