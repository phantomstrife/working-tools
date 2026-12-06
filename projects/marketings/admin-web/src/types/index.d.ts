import type { Metadata as NextMetadata } from 'next';
import type * as NextJs from 'next/server';
import type * as Supabase from '@admin-web/types/supabase';

declare global {
   declare namespace AdminWeb {
      type Primitive = string | number | boolean | string[] | number[] | boolean[];
      type Object = Record<string, unknown>;

      type Component<T = { children: ReactNode }> = React.FC<T>;
      type ReactNode = React.ReactNode;
      type JSXElement = React.JSX.Element;
   }

   declare namespace AdminWeb.Router {
      type Metadata = NextMetadata;

      type Proxy_Request = NextJs.NextRequest;
      type Proxy_Response = NextJs.NextResponse;

      type Layout = (properties: { children: ReactNode }) => Promise<ReactNode> | ReactNode;
      type Page<T = object> = (properties: {
         params: Promise<T>;
         searchParams?: Promise<Record<string, string | string[] | undefined>>;
      }) => Promise<ReactNode> | ReactNode;
   }

   declare namespace AdminWeb.Database {
      type Instance = Supabase.Database;
      type SupportedLocale = Supabase.SupportedLocale;
      type I18nLabel = Supabase.I18nLabel;
      type TransitionRequiredField = Supabase.TransitionRequiredField;
      type TaskChecklistItem = Supabase.TaskChecklistItem;

      type Account_Role = Instance['public']['Enums']['account_role'];
      type Master_Option_Category = Instance['public']['Enums']['master_option_category'];
      type Storage_Provider_Type = Instance['public']['Enums']['storage_provider_type'];
      type Task_Priority = Instance['public']['Enums']['task_priority'];
      type Task_Type = Instance['public']['Enums']['task_type'];

      type WorkspaceRole = Instance['public']['Tables']['workspace_role']['Row'];
      type WorkspaceRoleInsert = Instance['public']['Tables']['workspace_role']['Insert'];
      type WorkspaceRoleUpdate = Instance['public']['Tables']['workspace_role']['Update'];

      type Account = Instance['public']['Tables']['account']['Row'];
      type AccountInsert = Instance['public']['Tables']['account']['Insert'];
      type AccountUpdate = Instance['public']['Tables']['account']['Update'];

      type Team = Instance['public']['Tables']['team']['Row'];
      type TeamInsert = Instance['public']['Tables']['team']['Insert'];
      type TeamUpdate = Instance['public']['Tables']['team']['Update'];

      type TeamAccount = Instance['public']['Tables']['team_account']['Row'];
      type TeamAccountInsert = Instance['public']['Tables']['team_account']['Insert'];
      type TeamAccountUpdate = Instance['public']['Tables']['team_account']['Update'];

      type MasterOption = Instance['public']['Tables']['master_option']['Row'];
      type MasterOptionInsert = Instance['public']['Tables']['master_option']['Insert'];
      type MasterOptionUpdate = Instance['public']['Tables']['master_option']['Update'];

      type KanbanColumn = Instance['public']['Tables']['kanban_column']['Row'];
      type KanbanColumnInsert = Instance['public']['Tables']['kanban_column']['Insert'];
      type KanbanColumnUpdate = Instance['public']['Tables']['kanban_column']['Update'];

      type TeamKanbanColumn = Instance['public']['Tables']['team_kanban_column']['Row'];
      type TeamKanbanColumnInsert = Instance['public']['Tables']['team_kanban_column']['Insert'];
      type TeamKanbanColumnUpdate = Instance['public']['Tables']['team_kanban_column']['Update'];

      type KanbanTransition = Instance['public']['Tables']['kanban_transition']['Row'];
      type KanbanTransitionInsert = Instance['public']['Tables']['kanban_transition']['Insert'];
      type KanbanTransitionUpdate = Instance['public']['Tables']['kanban_transition']['Update'];

      type Submission = Instance['public']['Tables']['submission']['Row'];
      type SubmissionInsert = Instance['public']['Tables']['submission']['Insert'];
      type SubmissionUpdate = Instance['public']['Tables']['submission']['Update'];

      type StickyNote = Instance['public']['Tables']['sticky_note']['Row'];
      type StickyNoteInsert = Instance['public']['Tables']['sticky_note']['Insert'];
      type StickyNoteUpdate = Instance['public']['Tables']['sticky_note']['Update'];

      type Task = Instance['public']['Tables']['task']['Row'];
      type TaskInsert = Instance['public']['Tables']['task']['Insert'];
      type TaskUpdate = Instance['public']['Tables']['task']['Update'];

      type TaskAttachment = Instance['public']['Tables']['task_attachment']['Row'];
      type TaskAttachmentInsert = Instance['public']['Tables']['task_attachment']['Insert'];
      type TaskAttachmentUpdate = Instance['public']['Tables']['task_attachment']['Update'];

      type TaskComment = Instance['public']['Tables']['task_comment']['Row'];
      type TaskCommentInsert = Instance['public']['Tables']['task_comment']['Insert'];
      type TaskCommentUpdate = Instance['public']['Tables']['task_comment']['Update'];
   }

   declare namespace AdminWeb.Auth {
      interface RolePermissions {
         canViewTeamTasks: boolean;
         canManageTeamTasks: boolean;
         canAccessStickyNotes: boolean;
         canManageWorkflow: boolean;
      }

      interface CurrentAccount {
         account: Database.Account;
         teamIds: string[];
         role: Database.Account_Role;
         roleCode: string;
         roleProfile: Database.WorkspaceRole | null;
         permissions: RolePermissions;
         isSuperAdmin: boolean;
         isLeader: boolean;
         isMember: boolean;
      }
   }

   declare namespace AdminWeb.Features.Admin {
      interface TeamLite {
         id: string;
         name: string;
         slug: string;
         is_active: boolean;
      }

      interface AccountWithTeams extends Database.Account {
         teams: TeamLite[];
         roleProfile?: Database.WorkspaceRole | null;
      }

      interface RosterMember {
         id: string;
         email: string;
         full_name: string;
         role: Database.Account_Role;
         role_code?: string;
         is_active: boolean;
      }

      interface TeamWithDetails extends Database.Team {
         members: RosterMember[];
         activeColumnCount: number;
      }

      interface OverviewStats {
         totalAccounts: number;
         activeAccounts: number;
         totalRoles: number;
         totalTeams: number;
         activeTeams: number;
         totalMasterOptions: number;
         totalKanbanColumns: number;
         totalGlobalTransitions: number;
      }
   }

   declare namespace AdminWeb.Storage {
      interface ConfigSummary {
         provider: Database.Storage_Provider_Type;
         bucket: string;
         region?: string;
         configured: boolean;
         missingEnv: string[];
         maxFileSizeBytes: number;
      }

      interface HealthStatus {
         provider: Database.Storage_Provider_Type;
         bucket: string;
         region?: string;
         configured: boolean;
         ok: boolean;
         bucketMissing?: boolean;
         missingEnv: string[];
         message?: string;
      }

      interface SignedUploadPayload {
         provider: Database.Storage_Provider_Type;
         bucket: string;
         storageKey: string;
         uploadUrl: string;
         method: 'PUT';
         headers: Record<string, string>;
         token?: string;
         expiresInSeconds: number;
      }
   }

   declare namespace AdminWeb.Features.TaskAttachment {
      interface UploaderLite {
         id: string;
         full_name: string;
         email: string;
      }

      interface AttachmentItem extends Database.TaskAttachment {
         uploader: UploaderLite | null;
         isExternalLink: boolean;
         downloadUrl?: string;
      }
   }

   declare namespace AdminWeb.Features.Submission {
      interface MemberLite {
         id: string;
         full_name: string;
         email: string;
         role: Database.Account_Role;
         role_code?: string;
      }

      interface OptionLite {
         id: string;
         category: Database.Master_Option_Category;
         code: string;
         label_i18n: Database.I18nLabel;
         color: string | null;
         order_index: number;
         is_active: boolean;
      }

      interface SubmissionItem extends Database.Submission {
         team: Features.Admin.TeamLite | null;
         member: MemberLite | null;
         status: OptionLite | null;
         stickyNoteCount: number;
      }

      interface MasterOptionsBundle {
         submissionStatuses: OptionLite[];
      }
   }

   declare namespace AdminWeb.Features.StickyNote {
      interface SubmissionLite {
         id: string;
         team_id: string;
         event_name: string;
         event_date: string;
         iso_year: number;
         week_number: number;
      }

      interface ColumnLite {
         id: string;
         slug: string;
         label_i18n: Database.I18nLabel;
         color: string;
      }

      interface TaskSummary {
         id: string;
         sticky_note_id: string | null;
         team_id: string;
         title: string;
         start_date: string;
         deadline: string;
         air_date: string | null;
         assignee: Features.Submission.MemberLite | null;
         column: ColumnLite | null;
      }

      interface StickyNoteItem extends Database.StickyNote {
         team: Features.Admin.TeamLite | null;
         submission: SubmissionLite | null;
         creator: Features.Submission.MemberLite | null;
         contentFormat: Features.Submission.OptionLite | null;
         status: Features.Submission.OptionLite | null;
         tasks: TaskSummary[];
      }

      interface MasterOptionsBundle {
         contentFormats: Features.Submission.OptionLite[];
         stickyNoteStatuses: Features.Submission.OptionLite[];
      }

      interface TeamRosterMember {
         teamId: string;
         account: Features.Submission.MemberLite;
      }

      interface TeamInitialColumn {
         teamId: string;
         column: ColumnLite;
      }
   }

   declare namespace AdminWeb.Features.Kanban {
      interface BoardColumn {
         teamColumnId: string;
         columnId: string;
         slug: string;
         label_i18n: Database.I18nLabel;
         color: string;
         order_index: number;
         is_initial: boolean;
         is_submit_column: boolean;
         is_terminal: boolean;
      }

      interface EffectiveTransition {
         id: string;
         from_column_id: string;
         to_column_id: string;
         allowed_roles: string[];
         required_fields: Database.TransitionRequiredField[];
         popup_prompt_i18n: Database.I18nLabel | null;
         is_active: boolean;
         isTeamOverride: boolean;
      }

      interface StickyNoteLite {
         id: string;
         team_id: string;
         title: string;
         deadline: string | null;
         air_date: string | null;
      }

      interface TaskCommentItem extends Database.TaskComment {
         author: Features.Submission.MemberLite | null;
      }

      interface TaskCardItem extends Database.Task {
         assignee: Features.Submission.MemberLite | null;
         reviewer: Features.Submission.MemberLite | null;
         creator: Features.Submission.MemberLite | null;
         stickyNote: StickyNoteLite | null;
         attachmentCount: number;
         commentCount: number;
      }
   }

   declare namespace AdminWeb.Features.Calendar {
      interface ColumnBadge {
         id: string;
         slug: string;
         label_i18n: Database.I18nLabel;
         color: string;
         is_terminal: boolean;
         is_submit_column: boolean;
      }

      interface CalendarTaskItem extends Database.Task {
         assignee: Features.Submission.MemberLite | null;
         reviewer: Features.Submission.MemberLite | null;
         column: ColumnBadge | null;
         brandName: string | null;
         stickyNoteTitle: string | null;
         submissionEventName: string | null;
         attachmentCount: number;
      }
   }

   declare namespace AdminWeb.Store.Modal {
      interface Functions {
         open: (event?: React.MouseEvent | MouseEvent) => void;
         close: () => void;
      }
   }

   declare namespace AdminWeb.Utilities.Trycatch {
      type Result<T> = Resolved<T> | NotResolved;
      type ResultAsync<T> = Promise<Resolved<T> | NotResolved>;

      interface Debug extends Error {
         rawError?: unknown;
      }

      interface NotResolved {
         debug: Debug;
         message: string;
         error: true;
      }

      interface Resolved<T> {
         data: T;
         error: false;
      }
   }
}

export {};
