export type ViewMode = 'member' | 'leader';
export type DisplayLayout = 'month' | 'agenda';
export type SpanEdge = 'single' | 'start' | 'middle' | 'end';
export type MilestoneKind = 'start' | 'deadline' | 'air_date';

export type CurrentAccount = AdminWeb.Auth.CurrentAccount;
export type TeamLite = AdminWeb.Features.Admin.TeamLite;
export type MemberLite = AdminWeb.Features.Submission.MemberLite;
export type ColumnBadge = AdminWeb.Features.Calendar.ColumnBadge;
export type CalendarTaskItem = AdminWeb.Features.Calendar.CalendarTaskItem;
export type AttachmentItem = AdminWeb.Features.TaskAttachment.AttachmentItem;

export interface Properties {
   mode: ViewMode;
   currentAccount: CurrentAccount;
   teams: TeamLite[];
   selectedTeam: TeamLite | null;
   month: string;
   columns: ColumnBadge[];
   brands: string[];
   roster: MemberLite[];
   tasks: CalendarTaskItem[];
}

export interface CalendarDay {
   isoDate: string;
   dayNumber: number;
   isCurrentMonth: boolean;
   isToday: boolean;
}

export interface CalendarWeek {
   key: string;
   isoYear: number;
   weekNumber: number;
   days: CalendarDay[];
}

export interface DaySpanEntry {
   task: CalendarTaskItem;
   edge: SpanEdge;
   isOverdue: boolean;
}

export interface DaySchedule {
   spans: DaySpanEntry[];
   airDates: CalendarTaskItem[];
}

export interface AgendaEntry {
   key: string;
   kind: MilestoneKind;
   task: CalendarTaskItem;
   isOverdue: boolean;
}

export interface AgendaDayGroup {
   isoDate: string;
   isToday: boolean;
   entries: AgendaEntry[];
}

export interface CalendarTaskLivePatch {
   column_id?: string;
   submitted_at?: string | null;
   air_date?: string | null;
   attachmentDelta?: number;
}

export interface CalendarOverlayState {
   baseRef: CalendarTaskItem[];
   patches: Record<string, CalendarTaskLivePatch>;
}

export interface State {
   layout: DisplayLayout;
   search: string;
   columnFilter: string;
   assigneeFilter: string;
   brandFilter: string;
   showSpans: boolean;
   showAirDates: boolean;
   selectedDayIso: string | null;
   selectedTask: CalendarTaskItem | null;
   airDateDraft: string;
   isSavingAirDate: boolean;
   taskAttachments: AttachmentItem[];
   isLoadingAttachments: boolean;
}
