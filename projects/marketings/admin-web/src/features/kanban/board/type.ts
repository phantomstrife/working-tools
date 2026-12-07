export type ViewMode = 'member' | 'leader';

export type CurrentAccount = AdminWeb.Auth.CurrentAccount;
export type TeamLite = AdminWeb.Features.Admin.TeamLite;
export type MemberLite = AdminWeb.Features.Submission.MemberLite;
export type BoardColumn = AdminWeb.Features.Kanban.BoardColumn;
export type EffectiveTransition = AdminWeb.Features.Kanban.EffectiveTransition;
export type StickyNoteLite = AdminWeb.Features.Kanban.StickyNoteLite;
export type TaskCardItem = AdminWeb.Features.Kanban.TaskCardItem;
export type TaskCommentItem = AdminWeb.Features.Kanban.TaskCommentItem;
export type TaskChecklistItem = AdminWeb.Database.TaskChecklistItem;
export type TaskPriority = AdminWeb.Database.Task_Priority;
export type TaskType = AdminWeb.Database.Task_Type;
export type TransitionRequiredField = AdminWeb.Database.TransitionRequiredField;
export type AttachmentItem = AdminWeb.Features.TaskAttachment.AttachmentItem;

export interface Properties {
   mode: ViewMode;
   currentAccount: CurrentAccount;
   teams: TeamLite[];
   selectedTeam: TeamLite | null;
   columns: BoardColumn[];
   transitions: EffectiveTransition[];
   tasks: TaskCardItem[];
   roster: MemberLite[];
   stickyNotes: StickyNoteLite[];
}

export interface PendingTransition {
   task: TaskCardItem;
   fromColumn: BoardColumn;
   toColumn: BoardColumn;
   rule: EffectiveTransition | null;
   requiredFields: TransitionRequiredField[];
}

export interface TaskFormValues {
   stickyNoteId: string;
   assigneeId: string;
   reviewerId: string;
   priority: TaskPriority;
   taskType: TaskType;
   estimatedHours: string;
   labelsText: string;
   title: string;
   description: string;
   startDate: string;
   deadline: string;
   airDate: string;
   notes: string;
}

export interface State {
   search: string;
   assigneeFilter: string;
   priorityFilter: string;
   typeFilter: string;
   draggingTaskId: string | null;
   dragOverColumnId: string | null;
   movingTaskId: string | null;
   pendingTransition: PendingTransition | null;
   transitionNotes: string;
   transitionAirDate: string;
   transitionReviewerId: string;
   transitionChecklist: TaskChecklistItem[];
   transitionNewCheckItem: string;
   transitionAttachments: AttachmentItem[];
   isLoadingTransitionAttachments: boolean;
   detailTask: TaskCardItem | null;
   detailAttachments: AttachmentItem[];
   isLoadingDetailAttachments: boolean;
   detailComments: TaskCommentItem[];
   isLoadingDetailComments: boolean;
   detailNewComment: string;
   isPostingComment: boolean;
   deletingCommentId: string | null;
   detailNewCheckItem: string;
   isSavingChecklist: boolean;
   detailNotesDraft: string;
   isSavingDetailNotes: boolean;
   editingTask: TaskCardItem | null;
   deletingTask: TaskCardItem | null;
}

export interface TaskLivePatch {
   column_id?: string;
   position?: number;
   submitted_at?: string | null;
   air_date?: string | null;
   checklist?: TaskChecklistItem[];
   attachmentDelta?: number;
   commentDelta?: number;
}

export interface TaskOverlayState {
   baseRef: TaskCardItem[];
   patches: Record<string, TaskLivePatch>;
}

export interface TransitionEvaluation {
   allowed: boolean;
   sameColumn: boolean;
   rule: EffectiveTransition | null;
   requiredFields: TransitionRequiredField[];
}
