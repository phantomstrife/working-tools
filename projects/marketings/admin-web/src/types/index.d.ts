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

      type Account_Role = Instance['public']['Enums']['account_role'];
      type Master_Option_Category = Instance['public']['Enums']['master_option_category'];
      type Storage_Provider_Type = Instance['public']['Enums']['storage_provider_type'];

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
   }

   declare namespace AdminWeb.Auth {
      interface CurrentAccount {
         account: Database.Account;
         teamIds: string[];
         role: Database.Account_Role;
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
      }

      interface RosterMember {
         id: string;
         email: string;
         full_name: string;
         role: Database.Account_Role;
         is_active: boolean;
      }

      interface TeamWithDetails extends Database.Team {
         members: RosterMember[];
         activeColumnCount: number;
      }

      interface OverviewStats {
         totalAccounts: number;
         activeAccounts: number;
         totalTeams: number;
         activeTeams: number;
         totalMasterOptions: number;
         totalKanbanColumns: number;
         totalGlobalTransitions: number;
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
