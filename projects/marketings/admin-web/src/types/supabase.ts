export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type SupportedLocale = 'en' | 'vi';

export interface I18nLabel {
   en: string;
   vi: string;
   [key: string]: string;
}

export type TransitionRequiredField =
   | 'attachment'
   | 'notes'
   | 'air_date'
   | 'checklist_complete'
   | 'reviewer';

export interface TaskChecklistItem {
   id: string;
   text: string;
   done: boolean;
}

export type Database = {
   __InternalSupabase: {
      PostgrestVersion: '14.18';
   };
   public: {
      Tables: {
         workspace_role: {
            Row: {
               base_role: Database['public']['Enums']['account_role'];
               can_access_sticky_notes: boolean;
               can_manage_team_tasks: boolean;
               can_manage_workflow: boolean;
               can_view_team_tasks: boolean;
               code: string;
               color: string;
               created_at: string;
               description: string | null;
               id: string;
               is_active: boolean;
               is_system: boolean;
               label_i18n: I18nLabel;
               order_index: number;
               updated_at: string;
            };
            Insert: {
               base_role?: Database['public']['Enums']['account_role'];
               can_access_sticky_notes?: boolean;
               can_manage_team_tasks?: boolean;
               can_manage_workflow?: boolean;
               can_view_team_tasks?: boolean;
               code: string;
               color?: string;
               created_at?: string;
               description?: string | null;
               id?: string;
               is_active?: boolean;
               is_system?: boolean;
               label_i18n: I18nLabel;
               order_index?: number;
               updated_at?: string;
            };
            Update: {
               base_role?: Database['public']['Enums']['account_role'];
               can_access_sticky_notes?: boolean;
               can_manage_team_tasks?: boolean;
               can_manage_workflow?: boolean;
               can_view_team_tasks?: boolean;
               code?: string;
               color?: string;
               created_at?: string;
               description?: string | null;
               id?: string;
               is_active?: boolean;
               is_system?: boolean;
               label_i18n?: I18nLabel;
               order_index?: number;
               updated_at?: string;
            };
            Relationships: [];
         };
         account: {
            Row: {
               avatar_url: string | null;
               created_at: string;
               email: string;
               full_name: string;
               id: string;
               is_active: boolean;
               role: Database['public']['Enums']['account_role'];
               role_code: string;
               search_text: string | null;
               updated_at: string;
            };
            Insert: {
               avatar_url?: string | null;
               created_at?: string;
               email: string;
               full_name: string;
               id: string;
               is_active?: boolean;
               role?: Database['public']['Enums']['account_role'];
               role_code?: string;
               updated_at?: string;
            };
            Update: {
               avatar_url?: string | null;
               created_at?: string;
               email?: string;
               full_name?: string;
               id?: string;
               is_active?: boolean;
               role?: Database['public']['Enums']['account_role'];
               role_code?: string;
               updated_at?: string;
            };
            Relationships: [];
         };
         team: {
            Row: {
               created_at: string;
               description: string | null;
               id: string;
               is_active: boolean;
               name: string;
               search_text: string | null;
               slug: string;
               updated_at: string;
            };
            Insert: {
               created_at?: string;
               description?: string | null;
               id?: string;
               is_active?: boolean;
               name: string;
               slug: string;
               updated_at?: string;
            };
            Update: {
               created_at?: string;
               description?: string | null;
               id?: string;
               is_active?: boolean;
               name?: string;
               slug?: string;
               updated_at?: string;
            };
            Relationships: [];
         };
         team_account: {
            Row: {
               account_id: string;
               assigned_at: string;
               id: string;
               team_id: string;
            };
            Insert: {
               account_id: string;
               assigned_at?: string;
               id?: string;
               team_id: string;
            };
            Update: {
               account_id?: string;
               assigned_at?: string;
               id?: string;
               team_id?: string;
            };
            Relationships: [
               {
                  foreignKeyName: 'team_account_account_id_fkey';
                  columns: ['account_id'];
                  isOneToOne: false;
                  referencedRelation: 'account';
                  referencedColumns: ['id'];
               },
               {
                  foreignKeyName: 'team_account_team_id_fkey';
                  columns: ['team_id'];
                  isOneToOne: false;
                  referencedRelation: 'team';
                  referencedColumns: ['id'];
               },
            ];
         };
         master_option: {
            Row: {
               category: Database['public']['Enums']['master_option_category'];
               code: string;
               color: string | null;
               created_at: string;
               id: string;
               is_active: boolean;
               label_i18n: I18nLabel;
               order_index: number;
               search_text: string | null;
               updated_at: string;
            };
            Insert: {
               category: Database['public']['Enums']['master_option_category'];
               code: string;
               color?: string | null;
               created_at?: string;
               id?: string;
               is_active?: boolean;
               label_i18n: I18nLabel;
               order_index?: number;
               updated_at?: string;
            };
            Update: {
               category?: Database['public']['Enums']['master_option_category'];
               code?: string;
               color?: string | null;
               created_at?: string;
               id?: string;
               is_active?: boolean;
               label_i18n?: I18nLabel;
               order_index?: number;
               updated_at?: string;
            };
            Relationships: [];
         };
         kanban_column: {
            Row: {
               color: string;
               created_at: string;
               default_order_index: number;
               id: string;
               is_active: boolean;
               is_submit_column: boolean;
               is_terminal: boolean;
               label_i18n: I18nLabel;
               search_text: string | null;
               slug: string;
               updated_at: string;
            };
            Insert: {
               color?: string;
               created_at?: string;
               default_order_index?: number;
               id?: string;
               is_active?: boolean;
               is_submit_column?: boolean;
               is_terminal?: boolean;
               label_i18n: I18nLabel;
               slug: string;
               updated_at?: string;
            };
            Update: {
               color?: string;
               created_at?: string;
               default_order_index?: number;
               id?: string;
               is_active?: boolean;
               is_submit_column?: boolean;
               is_terminal?: boolean;
               label_i18n?: I18nLabel;
               slug?: string;
               updated_at?: string;
            };
            Relationships: [];
         };
         team_kanban_column: {
            Row: {
               column_id: string;
               created_at: string;
               id: string;
               is_active: boolean;
               is_initial: boolean;
               order_index: number;
               team_id: string;
            };
            Insert: {
               column_id: string;
               created_at?: string;
               id?: string;
               is_active?: boolean;
               is_initial?: boolean;
               order_index?: number;
               team_id: string;
            };
            Update: {
               column_id?: string;
               created_at?: string;
               id?: string;
               is_active?: boolean;
               is_initial?: boolean;
               order_index?: number;
               team_id?: string;
            };
            Relationships: [
               {
                  foreignKeyName: 'team_kanban_column_column_id_fkey';
                  columns: ['column_id'];
                  isOneToOne: false;
                  referencedRelation: 'kanban_column';
                  referencedColumns: ['id'];
               },
               {
                  foreignKeyName: 'team_kanban_column_team_id_fkey';
                  columns: ['team_id'];
                  isOneToOne: false;
                  referencedRelation: 'team';
                  referencedColumns: ['id'];
               },
            ];
         };
         kanban_transition: {
            Row: {
               allowed_roles: string[];
               created_at: string;
               from_column_id: string;
               id: string;
               is_active: boolean;
               popup_prompt_i18n: I18nLabel | null;
               required_fields: TransitionRequiredField[];
               team_id: string | null;
               to_column_id: string;
            };
            Insert: {
               allowed_roles?: string[];
               created_at?: string;
               from_column_id: string;
               id?: string;
               is_active?: boolean;
               popup_prompt_i18n?: I18nLabel | null;
               required_fields?: TransitionRequiredField[];
               team_id?: string | null;
               to_column_id: string;
            };
            Update: {
               allowed_roles?: string[];
               created_at?: string;
               from_column_id?: string;
               id?: string;
               is_active?: boolean;
               popup_prompt_i18n?: I18nLabel | null;
               required_fields?: TransitionRequiredField[];
               team_id?: string | null;
               to_column_id?: string;
            };
            Relationships: [
               {
                  foreignKeyName: 'kanban_transition_from_column_id_fkey';
                  columns: ['from_column_id'];
                  isOneToOne: false;
                  referencedRelation: 'kanban_column';
                  referencedColumns: ['id'];
               },
               {
                  foreignKeyName: 'kanban_transition_team_id_fkey';
                  columns: ['team_id'];
                  isOneToOne: false;
                  referencedRelation: 'team';
                  referencedColumns: ['id'];
               },
               {
                  foreignKeyName: 'kanban_transition_to_column_id_fkey';
                  columns: ['to_column_id'];
                  isOneToOne: false;
                  referencedRelation: 'kanban_column';
                  referencedColumns: ['id'];
               },
            ];
         };
         submission: {
            Row: {
               brand_id: string | null;
               brand_name: string;
               created_at: string;
               event_brief: string;
               event_date: string;
               event_name: string;
               id: string;
               iso_year: number;
               member_id: string;
               member_role_id: string | null;
               member_role_name: string;
               search_text: string | null;
               status_id: string | null;
               submit_type_id: string | null;
               submit_type_name: string;
               team_id: string;
               updated_at: string;
               week_number: number;
            };
            Insert: {
               brand_id?: string | null;
               brand_name: string;
               created_at?: string;
               event_brief: string;
               event_date: string;
               event_name: string;
               id?: string;
               member_id: string;
               member_role_id?: string | null;
               member_role_name: string;
               status_id?: string | null;
               submit_type_id?: string | null;
               submit_type_name: string;
               team_id: string;
               updated_at?: string;
            };
            Update: {
               brand_id?: string | null;
               brand_name?: string;
               created_at?: string;
               event_brief?: string;
               event_date?: string;
               event_name?: string;
               id?: string;
               member_id?: string;
               member_role_id?: string | null;
               member_role_name?: string;
               status_id?: string | null;
               submit_type_id?: string | null;
               submit_type_name?: string;
               team_id?: string;
               updated_at?: string;
            };
            Relationships: [
               {
                  foreignKeyName: 'submission_brand_id_fkey';
                  columns: ['brand_id'];
                  isOneToOne: false;
                  referencedRelation: 'master_option';
                  referencedColumns: ['id'];
               },
               {
                  foreignKeyName: 'submission_member_id_fkey';
                  columns: ['member_id'];
                  isOneToOne: false;
                  referencedRelation: 'account';
                  referencedColumns: ['id'];
               },
               {
                  foreignKeyName: 'submission_member_role_id_fkey';
                  columns: ['member_role_id'];
                  isOneToOne: false;
                  referencedRelation: 'master_option';
                  referencedColumns: ['id'];
               },
               {
                  foreignKeyName: 'submission_status_id_fkey';
                  columns: ['status_id'];
                  isOneToOne: false;
                  referencedRelation: 'master_option';
                  referencedColumns: ['id'];
               },
               {
                  foreignKeyName: 'submission_submit_type_id_fkey';
                  columns: ['submit_type_id'];
                  isOneToOne: false;
                  referencedRelation: 'master_option';
                  referencedColumns: ['id'];
               },
               {
                  foreignKeyName: 'submission_team_id_fkey';
                  columns: ['team_id'];
                  isOneToOne: false;
                  referencedRelation: 'team';
                  referencedColumns: ['id'];
               },
            ];
         };
         sticky_note: {
            Row: {
               air_date: string | null;
               content: string | null;
               content_direction_ref: string | null;
               content_format_id: string | null;
               created_at: string;
               created_by: string;
               deadline: string | null;
               id: string;
               input_date: string | null;
               is_checked: boolean;
               notes: string | null;
               output_requirement: string | null;
               search_text: string | null;
               status_id: string | null;
               submission_id: string | null;
               team_id: string;
               title: string;
               updated_at: string;
            };
            Insert: {
               air_date?: string | null;
               content?: string | null;
               content_direction_ref?: string | null;
               content_format_id?: string | null;
               created_at?: string;
               created_by: string;
               deadline?: string | null;
               id?: string;
               input_date?: string | null;
               is_checked?: boolean;
               notes?: string | null;
               output_requirement?: string | null;
               status_id?: string | null;
               submission_id?: string | null;
               team_id: string;
               title: string;
               updated_at?: string;
            };
            Update: {
               air_date?: string | null;
               content?: string | null;
               content_direction_ref?: string | null;
               content_format_id?: string | null;
               created_at?: string;
               created_by?: string;
               deadline?: string | null;
               id?: string;
               input_date?: string | null;
               is_checked?: boolean;
               notes?: string | null;
               output_requirement?: string | null;
               status_id?: string | null;
               submission_id?: string | null;
               team_id?: string;
               title?: string;
               updated_at?: string;
            };
            Relationships: [
               {
                  foreignKeyName: 'sticky_note_content_format_id_fkey';
                  columns: ['content_format_id'];
                  isOneToOne: false;
                  referencedRelation: 'master_option';
                  referencedColumns: ['id'];
               },
               {
                  foreignKeyName: 'sticky_note_created_by_fkey';
                  columns: ['created_by'];
                  isOneToOne: false;
                  referencedRelation: 'account';
                  referencedColumns: ['id'];
               },
               {
                  foreignKeyName: 'sticky_note_status_id_fkey';
                  columns: ['status_id'];
                  isOneToOne: false;
                  referencedRelation: 'master_option';
                  referencedColumns: ['id'];
               },
               {
                  foreignKeyName: 'sticky_note_submission_id_fkey';
                  columns: ['submission_id'];
                  isOneToOne: false;
                  referencedRelation: 'submission';
                  referencedColumns: ['id'];
               },
               {
                  foreignKeyName: 'sticky_note_team_id_fkey';
                  columns: ['team_id'];
                  isOneToOne: false;
                  referencedRelation: 'team';
                  referencedColumns: ['id'];
               },
            ];
         };
         task: {
            Row: {
               air_date: string | null;
               assignee_id: string;
               checklist: TaskChecklistItem[];
               column_id: string;
               created_at: string;
               created_by: string;
               deadline: string;
               description: string | null;
               estimated_hours: number | null;
               id: string;
               labels: string[];
               notes: string | null;
               position: number;
               priority: Database['public']['Enums']['task_priority'];
               reviewer_id: string | null;
               search_text: string | null;
               start_date: string;
               sticky_note_id: string | null;
               submitted_at: string | null;
               task_key: string;
               task_number: number;
               task_type: Database['public']['Enums']['task_type'];
               team_id: string;
               title: string;
               updated_at: string;
            };
            Insert: {
               air_date?: string | null;
               assignee_id: string;
               checklist?: TaskChecklistItem[];
               column_id: string;
               created_at?: string;
               created_by: string;
               deadline: string;
               description?: string | null;
               estimated_hours?: number | null;
               id?: string;
               labels?: string[];
               notes?: string | null;
               position?: number;
               priority?: Database['public']['Enums']['task_priority'];
               reviewer_id?: string | null;
               start_date: string;
               sticky_note_id?: string | null;
               submitted_at?: string | null;
               task_key?: string;
               task_number?: number;
               task_type?: Database['public']['Enums']['task_type'];
               team_id: string;
               title: string;
               updated_at?: string;
            };
            Update: {
               air_date?: string | null;
               assignee_id?: string;
               checklist?: TaskChecklistItem[];
               column_id?: string;
               created_at?: string;
               created_by?: string;
               deadline?: string;
               description?: string | null;
               estimated_hours?: number | null;
               id?: string;
               labels?: string[];
               notes?: string | null;
               position?: number;
               priority?: Database['public']['Enums']['task_priority'];
               reviewer_id?: string | null;
               start_date?: string;
               sticky_note_id?: string | null;
               submitted_at?: string | null;
               task_key?: string;
               task_number?: number;
               task_type?: Database['public']['Enums']['task_type'];
               team_id?: string;
               title?: string;
               updated_at?: string;
            };
            Relationships: [
               {
                  foreignKeyName: 'task_assignee_id_fkey';
                  columns: ['assignee_id'];
                  isOneToOne: false;
                  referencedRelation: 'account';
                  referencedColumns: ['id'];
               },
               {
                  foreignKeyName: 'task_column_id_fkey';
                  columns: ['column_id'];
                  isOneToOne: false;
                  referencedRelation: 'kanban_column';
                  referencedColumns: ['id'];
               },
               {
                  foreignKeyName: 'task_created_by_fkey';
                  columns: ['created_by'];
                  isOneToOne: false;
                  referencedRelation: 'account';
                  referencedColumns: ['id'];
               },
               {
                  foreignKeyName: 'task_sticky_note_id_fkey';
                  columns: ['sticky_note_id'];
                  isOneToOne: false;
                  referencedRelation: 'sticky_note';
                  referencedColumns: ['id'];
               },
               {
                  foreignKeyName: 'task_team_id_fkey';
                  columns: ['team_id'];
                  isOneToOne: false;
                  referencedRelation: 'team';
                  referencedColumns: ['id'];
               },
            ];
         };
         task_attachment: {
            Row: {
               created_at: string;
               external_url: string | null;
               file_name: string;
               file_size: number | null;
               id: string;
               mime_type: string | null;
               storage_key: string;
               storage_provider: Database['public']['Enums']['storage_provider_type'];
               task_id: string;
               uploaded_by: string;
            };
            Insert: {
               created_at?: string;
               external_url?: string | null;
               file_name: string;
               file_size?: number | null;
               id?: string;
               mime_type?: string | null;
               storage_key: string;
               storage_provider: Database['public']['Enums']['storage_provider_type'];
               task_id: string;
               uploaded_by: string;
            };
            Update: {
               created_at?: string;
               external_url?: string | null;
               file_name?: string;
               file_size?: number | null;
               id?: string;
               mime_type?: string | null;
               storage_key?: string;
               storage_provider?: Database['public']['Enums']['storage_provider_type'];
               task_id?: string;
               uploaded_by?: string;
            };
            Relationships: [
               {
                  foreignKeyName: 'task_attachment_task_id_fkey';
                  columns: ['task_id'];
                  isOneToOne: false;
                  referencedRelation: 'task';
                  referencedColumns: ['id'];
               },
               {
                  foreignKeyName: 'task_attachment_uploaded_by_fkey';
                  columns: ['uploaded_by'];
                  isOneToOne: false;
                  referencedRelation: 'account';
                  referencedColumns: ['id'];
               },
            ];
         };
         task_comment: {
            Row: {
               author_id: string;
               body: string;
               created_at: string;
               id: string;
               is_transition_note: boolean;
               task_id: string;
               updated_at: string;
            };
            Insert: {
               author_id: string;
               body: string;
               created_at?: string;
               id?: string;
               is_transition_note?: boolean;
               task_id: string;
               updated_at?: string;
            };
            Update: {
               author_id?: string;
               body?: string;
               created_at?: string;
               id?: string;
               is_transition_note?: boolean;
               task_id?: string;
               updated_at?: string;
            };
            Relationships: [
               {
                  foreignKeyName: 'task_comment_author_id_fkey';
                  columns: ['author_id'];
                  isOneToOne: false;
                  referencedRelation: 'account';
                  referencedColumns: ['id'];
               },
               {
                  foreignKeyName: 'task_comment_task_id_fkey';
                  columns: ['task_id'];
                  isOneToOne: false;
                  referencedRelation: 'task';
                  referencedColumns: ['id'];
               },
            ];
         };
      };
      Views: {
         [_ in never]: never;
      };
      Functions: {
         can_access_sticky_notes: {
            Args: Record<PropertyKey, never>;
            Returns: boolean;
         };
         can_manage_team_tasks: {
            Args: Record<PropertyKey, never>;
            Returns: boolean;
         };
         can_manage_workflow: {
            Args: Record<PropertyKey, never>;
            Returns: boolean;
         };
         can_transition_task: {
            Args: {
               p_from_col: string;
               p_role_code: string;
               p_team_id: string;
               p_to_col: string;
            };
            Returns: boolean;
         };
         can_view_team_tasks: {
            Args: Record<PropertyKey, never>;
            Returns: boolean;
         };
         get_my_role: {
            Args: Record<PropertyKey, never>;
            Returns: Database['public']['Enums']['account_role'] | null;
         };
         get_my_role_code: {
            Args: Record<PropertyKey, never>;
            Returns: string | null;
         };
         is_assigned_to_team: {
            Args: {
               p_team_id: string;
            };
            Returns: boolean;
         };
         is_super_admin: {
            Args: Record<PropertyKey, never>;
            Returns: boolean;
         };
         is_task_assignee: {
            Args: {
               p_task_id: string;
            };
            Returns: boolean;
         };
         is_task_in_my_team: {
            Args: {
               p_task_id: string;
            };
            Returns: boolean;
         };
         shares_team_with_me: {
            Args: {
               p_account_id: string;
            };
            Returns: boolean;
         };
      };
      Enums: {
         account_role: 'super_admin' | 'leader' | 'member';
         master_option_category:
            | 'brand'
            | 'submit_type'
            | 'member_role'
            | 'content_format'
            | 'sticky_note_status'
            | 'submission_status';
         storage_provider_type: 'supabase' | 's3';
         task_priority: 'low' | 'medium' | 'high' | 'urgent';
         task_type: 'task' | 'content' | 'design' | 'video' | 'review' | 'bug';
      };
      CompositeTypes: {
         [_ in never]: never;
      };
   };
};

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>;
type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, 'public'>];

export type Tables<
   DefaultSchemaTableNameOrOptions extends
      | keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
      | { schema: keyof DatabaseWithoutInternals },
   TableName extends DefaultSchemaTableNameOrOptions extends {
      schema: keyof DatabaseWithoutInternals;
   }
      ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
           DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])
      : never = never,
> = DefaultSchemaTableNameOrOptions extends {
   schema: keyof DatabaseWithoutInternals;
}
   ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])[TableName] extends {
        Row: infer R;
     }
      ? R
      : never
   : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
     ? (DefaultSchema['Tables'] & DefaultSchema['Views'])[DefaultSchemaTableNameOrOptions] extends {
          Row: infer R;
       }
        ? R
        : never
     : never;

export type TablesInsert<
   DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
   TableName extends DefaultSchemaTableNameOrOptions extends {
      schema: keyof DatabaseWithoutInternals;
   }
      ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
      : never = never,
> = DefaultSchemaTableNameOrOptions extends {
   schema: keyof DatabaseWithoutInternals;
}
   ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
        Insert: infer I;
     }
      ? I
      : never
   : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
     ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
          Insert: infer I;
       }
        ? I
        : never
     : never;

export type TablesUpdate<
   DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
   TableName extends DefaultSchemaTableNameOrOptions extends {
      schema: keyof DatabaseWithoutInternals;
   }
      ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
      : never = never,
> = DefaultSchemaTableNameOrOptions extends {
   schema: keyof DatabaseWithoutInternals;
}
   ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
        Update: infer U;
     }
      ? U
      : never
   : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
     ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
          Update: infer U;
       }
        ? U
        : never
     : never;

export type Enums<
   DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums'] | { schema: keyof DatabaseWithoutInternals },
   EnumName extends DefaultSchemaEnumNameOrOptions extends {
      schema: keyof DatabaseWithoutInternals;
   }
      ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums']
      : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
   schema: keyof DatabaseWithoutInternals;
}
   ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums'][EnumName]
   : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums']
     ? DefaultSchema['Enums'][DefaultSchemaEnumNameOrOptions]
     : never;

export const Constants = {
   public: {
      Enums: {
         account_role: ['super_admin', 'leader', 'member'],
         master_option_category: [
            'brand',
            'submit_type',
            'member_role',
            'content_format',
            'sticky_note_status',
            'submission_status',
         ],
         storage_provider_type: ['supabase', 's3'],
         task_priority: ['low', 'medium', 'high', 'urgent'],
         task_type: ['task', 'content', 'design', 'video', 'review', 'bug'],
      },
   },
} as const;
