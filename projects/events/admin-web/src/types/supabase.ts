export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
   // Allows to automatically instantiate createClient with right options
   // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
   __InternalSupabase: {
      PostgrestVersion: '14.18';
   };
   public: {
      Tables: {
         accounts: {
            Row: {
               company_id: string | null;
               created_at: string | null;
               created_by: string | null;
               email: string;
               full_name: string;
               id: string;
               is_active: boolean | null;
               password_hash: string;
               phone: string | null;
               role: Database['public']['Enums']['account_role'];
               updated_at: string | null;
               username: string | null;
            };
            Insert: {
               company_id?: string | null;
               created_at?: string | null;
               created_by?: string | null;
               email: string;
               full_name: string;
               id?: string;
               is_active?: boolean | null;
               password_hash: string;
               phone?: string | null;
               role: Database['public']['Enums']['account_role'];
               updated_at?: string | null;
               username?: string | null;
            };
            Update: {
               company_id?: string | null;
               created_at?: string | null;
               created_by?: string | null;
               email?: string;
               full_name?: string;
               id?: string;
               is_active?: boolean | null;
               password_hash?: string;
               phone?: string | null;
               role?: Database['public']['Enums']['account_role'];
               updated_at?: string | null;
               username?: string | null;
            };
            Relationships: [
               {
                  foreignKeyName: 'accounts_company_id_fkey';
                  columns: ['company_id'];
                  isOneToOne: false;
                  referencedRelation: 'companies';
                  referencedColumns: ['id'];
               },
               {
                  foreignKeyName: 'accounts_created_by_fkey';
                  columns: ['created_by'];
                  isOneToOne: false;
                  referencedRelation: 'accounts';
                  referencedColumns: ['id'];
               },
            ];
         };
         companies: {
            Row: {
               address: string | null;
               contact_email: string | null;
               contact_person: string | null;
               contact_phone: string | null;
               created_at: string | null;
               id: string;
               industry: string | null;
               logo_url: string | null;
               name: string;
               status: Database['public']['Enums']['company_status'] | null;
               tax_code: string | null;
               updated_at: string | null;
            };
            Insert: {
               address?: string | null;
               contact_email?: string | null;
               contact_person?: string | null;
               contact_phone?: string | null;
               created_at?: string | null;
               id?: string;
               industry?: string | null;
               logo_url?: string | null;
               name: string;
               status?: Database['public']['Enums']['company_status'] | null;
               tax_code?: string | null;
               updated_at?: string | null;
            };
            Update: {
               address?: string | null;
               contact_email?: string | null;
               contact_person?: string | null;
               contact_phone?: string | null;
               created_at?: string | null;
               id?: string;
               industry?: string | null;
               logo_url?: string | null;
               name?: string;
               status?: Database['public']['Enums']['company_status'] | null;
               tax_code?: string | null;
               updated_at?: string | null;
            };
            Relationships: [];
         };
         events: {
            Row: {
               banner_url: string | null;
               company_id: string;
               created_at: string | null;
               description: string | null;
               end_time: string | null;
               id: string;
               location_address: string | null;
               location_name: string | null;
               name: string;
               slug: string;
               start_time: string | null;
               status: Database['public']['Enums']['event_status'] | null;
               theme_config: Json | null;
               updated_at: string | null;
            };
            Insert: {
               banner_url?: string | null;
               company_id: string;
               created_at?: string | null;
               description?: string | null;
               end_time?: string | null;
               id?: string;
               location_address?: string | null;
               location_name?: string | null;
               name: string;
               slug: string;
               start_time?: string | null;
               status?: Database['public']['Enums']['event_status'] | null;
               theme_config?: Json | null;
               updated_at?: string | null;
            };
            Update: {
               banner_url?: string | null;
               company_id?: string;
               created_at?: string | null;
               description?: string | null;
               end_time?: string | null;
               id?: string;
               location_address?: string | null;
               location_name?: string | null;
               name?: string;
               slug?: string;
               start_time?: string | null;
               status?: Database['public']['Enums']['event_status'] | null;
               theme_config?: Json | null;
               updated_at?: string | null;
            };
            Relationships: [
               {
                  foreignKeyName: 'events_company_id_fkey';
                  columns: ['company_id'];
                  isOneToOne: false;
                  referencedRelation: 'companies';
                  referencedColumns: ['id'];
               },
            ];
         };
         game_accounts: {
            Row: {
               account_id: string;
               assigned_at: string | null;
               event_id: string;
               game_id: string;
               id: string;
            };
            Insert: {
               account_id: string;
               assigned_at?: string | null;
               event_id: string;
               game_id: string;
               id?: string;
            };
            Update: {
               account_id?: string;
               assigned_at?: string | null;
               event_id?: string;
               game_id?: string;
               id?: string;
            };
            Relationships: [
               {
                  foreignKeyName: 'game_accounts_account_id_fkey';
                  columns: ['account_id'];
                  isOneToOne: false;
                  referencedRelation: 'accounts';
                  referencedColumns: ['id'];
               },
               {
                  foreignKeyName: 'game_accounts_event_id_fkey';
                  columns: ['event_id'];
                  isOneToOne: false;
                  referencedRelation: 'events';
                  referencedColumns: ['id'];
               },
               {
                  foreignKeyName: 'game_accounts_game_id_fkey';
                  columns: ['game_id'];
                  isOneToOne: false;
                  referencedRelation: 'games';
                  referencedColumns: ['id'];
               },
            ];
         };
         games: {
            Row: {
               config: Json | null;
               created_at: string | null;
               description: string | null;
               event_id: string;
               game_type: Database['public']['Enums']['game_type'];
               id: string;
               is_dev_only: boolean | null;
               name: string;
               status: Database['public']['Enums']['game_status'] | null;
               updated_at: string | null;
            };
            Insert: {
               config?: Json | null;
               created_at?: string | null;
               description?: string | null;
               event_id: string;
               game_type: Database['public']['Enums']['game_type'];
               id?: string;
               is_dev_only?: boolean | null;
               name: string;
               status?: Database['public']['Enums']['game_status'] | null;
               updated_at?: string | null;
            };
            Update: {
               config?: Json | null;
               created_at?: string | null;
               description?: string | null;
               event_id?: string;
               game_type?: Database['public']['Enums']['game_type'];
               id?: string;
               is_dev_only?: boolean | null;
               name?: string;
               status?: Database['public']['Enums']['game_status'] | null;
               updated_at?: string | null;
            };
            Relationships: [
               {
                  foreignKeyName: 'games_event_id_fkey';
                  columns: ['event_id'];
                  isOneToOne: false;
                  referencedRelation: 'events';
                  referencedColumns: ['id'];
               },
            ];
         };
         logs: {
            Row: {
               account_id: string | null;
               action_type: Database['public']['Enums']['log_action_type'];
               created_at: string | null;
               event_id: string | null;
               game_id: string | null;
               id: string;
               metadata: Json | null;
               target_entity: string;
               target_id: string | null;
            };
            Insert: {
               account_id?: string | null;
               action_type: Database['public']['Enums']['log_action_type'];
               created_at?: string | null;
               event_id?: string | null;
               game_id?: string | null;
               id?: string;
               metadata?: Json | null;
               target_entity: string;
               target_id?: string | null;
            };
            Update: {
               account_id?: string | null;
               action_type?: Database['public']['Enums']['log_action_type'];
               created_at?: string | null;
               event_id?: string | null;
               game_id?: string | null;
               id?: string;
               metadata?: Json | null;
               target_entity?: string;
               target_id?: string | null;
            };
            Relationships: [
               {
                  foreignKeyName: 'logs_account_id_fkey';
                  columns: ['account_id'];
                  isOneToOne: false;
                  referencedRelation: 'accounts';
                  referencedColumns: ['id'];
               },
               {
                  foreignKeyName: 'logs_event_id_fkey';
                  columns: ['event_id'];
                  isOneToOne: false;
                  referencedRelation: 'events';
                  referencedColumns: ['id'];
               },
               {
                  foreignKeyName: 'logs_game_id_fkey';
                  columns: ['game_id'];
                  isOneToOne: false;
                  referencedRelation: 'games';
                  referencedColumns: ['id'];
               },
            ];
         };
         lucky_draw_attendants: {
            Row: {
               accommodation: boolean | null;
               check_in_method: Database['public']['Enums']['check_in_method_type'] | null;
               checked_in_at: string | null;
               checked_in_by: string | null;
               citizen_id: string | null;
               company_name: string | null;
               created_at: string | null;
               custom_metadata: Json | null;
               department: string | null;
               email: string | null;
               email_sent_at: string | null;
               email_status: Database['public']['Enums']['email_status_type'] | null;
               full_name: string;
               game_id: string;
               group_name: string | null;
               has_won: boolean | null;
               id: string;
               is_checked_in: boolean | null;
               is_draw_eligible: boolean;
               phone: string | null;
               qr_code_payload: string;
               representative: string | null;
               representative_phone: string | null;
               representative_salutation: string | null;
               sale_in_charge: string | null;
               salutation: string | null;
               ticket_code: string;
               updated_at: string | null;
            };
            Insert: {
               accommodation?: boolean | null;
               check_in_method?: Database['public']['Enums']['check_in_method_type'] | null;
               checked_in_at?: string | null;
               checked_in_by?: string | null;
               citizen_id?: string | null;
               company_name?: string | null;
               created_at?: string | null;
               custom_metadata?: Json | null;
               department?: string | null;
               email?: string | null;
               email_sent_at?: string | null;
               email_status?: Database['public']['Enums']['email_status_type'] | null;
               full_name: string;
               game_id: string;
               group_name?: string | null;
               has_won?: boolean | null;
               id?: string;
               is_checked_in?: boolean | null;
               is_draw_eligible?: boolean;
               phone?: string | null;
               qr_code_payload: string;
               representative?: string | null;
               representative_phone?: string | null;
               representative_salutation?: string | null;
               sale_in_charge?: string | null;
               salutation?: string | null;
               ticket_code: string;
               updated_at?: string | null;
            };
            Update: {
               accommodation?: boolean | null;
               check_in_method?: Database['public']['Enums']['check_in_method_type'] | null;
               checked_in_at?: string | null;
               checked_in_by?: string | null;
               citizen_id?: string | null;
               company_name?: string | null;
               created_at?: string | null;
               custom_metadata?: Json | null;
               department?: string | null;
               email?: string | null;
               email_sent_at?: string | null;
               email_status?: Database['public']['Enums']['email_status_type'] | null;
               full_name?: string;
               game_id?: string;
               group_name?: string | null;
               has_won?: boolean | null;
               id?: string;
               is_checked_in?: boolean | null;
               is_draw_eligible?: boolean;
               phone?: string | null;
               qr_code_payload?: string;
               representative?: string | null;
               representative_phone?: string | null;
               representative_salutation?: string | null;
               sale_in_charge?: string | null;
               salutation?: string | null;
               ticket_code?: string;
               updated_at?: string | null;
            };
            Relationships: [
               {
                  foreignKeyName: 'lucky_draw_attendants_checked_in_by_fkey';
                  columns: ['checked_in_by'];
                  isOneToOne: false;
                  referencedRelation: 'accounts';
                  referencedColumns: ['id'];
               },
               {
                  foreignKeyName: 'lucky_draw_attendants_game_id_fkey';
                  columns: ['game_id'];
                  isOneToOne: false;
                  referencedRelation: 'games';
                  referencedColumns: ['id'];
               },
            ];
         };
         lucky_draw_prizes: {
            Row: {
               created_at: string | null;
               description: string | null;
               designated_attendant_ids: string[];
               game_id: string;
               id: string;
               image_url: string | null;
               name: string;
               remaining_quantity: number;
               tier_order: number;
               total_quantity: number;
               updated_at: string | null;
            };
            Insert: {
               created_at?: string | null;
               description?: string | null;
               designated_attendant_ids?: string[];
               game_id: string;
               id?: string;
               image_url?: string | null;
               name: string;
               remaining_quantity: number;
               tier_order: number;
               total_quantity: number;
               updated_at?: string | null;
            };
            Update: {
               created_at?: string | null;
               description?: string | null;
               designated_attendant_ids?: string[];
               game_id?: string;
               id?: string;
               image_url?: string | null;
               name?: string;
               remaining_quantity?: number;
               tier_order?: number;
               total_quantity?: number;
               updated_at?: string | null;
            };
            Relationships: [
               {
                  foreignKeyName: 'lucky_draw_prizes_game_id_fkey';
                  columns: ['game_id'];
                  isOneToOne: false;
                  referencedRelation: 'games';
                  referencedColumns: ['id'];
               },
            ];
         };
         lucky_draw_winners: {
            Row: {
               attendant_id: string;
               drawn_by: string | null;
               game_id: string;
               id: string;
               prize_id: string;
               won_at: string | null;
            };
            Insert: {
               attendant_id: string;
               drawn_by?: string | null;
               game_id: string;
               id?: string;
               prize_id: string;
               won_at?: string | null;
            };
            Update: {
               attendant_id?: string;
               drawn_by?: string | null;
               game_id?: string;
               id?: string;
               prize_id?: string;
               won_at?: string | null;
            };
            Relationships: [
               {
                  foreignKeyName: 'lucky_draw_winners_attendant_id_fkey';
                  columns: ['attendant_id'];
                  isOneToOne: false;
                  referencedRelation: 'lucky_draw_attendants';
                  referencedColumns: ['id'];
               },
               {
                  foreignKeyName: 'lucky_draw_winners_drawn_by_fkey';
                  columns: ['drawn_by'];
                  isOneToOne: false;
                  referencedRelation: 'accounts';
                  referencedColumns: ['id'];
               },
               {
                  foreignKeyName: 'lucky_draw_winners_game_id_fkey';
                  columns: ['game_id'];
                  isOneToOne: false;
                  referencedRelation: 'games';
                  referencedColumns: ['id'];
               },
               {
                  foreignKeyName: 'lucky_draw_winners_prize_id_fkey';
                  columns: ['prize_id'];
                  isOneToOne: false;
                  referencedRelation: 'lucky_draw_prizes';
                  referencedColumns: ['id'];
               },
            ];
         };
      };
      Views: {
         [_ in never]: never;
      };
      Functions: {
         check_in_attendant: {
            Args: {
               p_game_id: string;
               p_method: Database['public']['Enums']['check_in_method_type'];
               p_action?: string;
               p_qr_code_payload?: string | null;
               p_attendant_id?: string | null;
               p_search_query?: string | null;
               p_has_rep_salutation?: boolean;
               p_rep_salutation?: string | null;
               p_has_representative?: boolean;
               p_representative?: string | null;
               p_has_rep_phone?: boolean;
               p_rep_phone?: string | null;
            };
            Returns: Json;
         };
         commit_lucky_draw_winner: {
            Args: {
               p_game_id: string;
               p_prize_id: string;
               p_attendant_id: string;
               p_revoke_winner_id?: string | null;
            };
            Returns: Json;
         };
         get_caller_assigned_event_ids: {
            Args: never;
            Returns: string[];
         };
         get_caller_assigned_game_ids: {
            Args: never;
            Returns: string[];
         };
         get_caller_company_account_ids: {
            Args: never;
            Returns: string[];
         };
         get_caller_company_event_ids: {
            Args: never;
            Returns: string[];
         };
         get_caller_company_game_ids: {
            Args: never;
            Returns: string[];
         };
         get_caller_company_id: {
            Args: never;
            Returns: string | null;
         };
         get_caller_role: {
            Args: never;
            Returns: Database['public']['Enums']['account_role'] | null;
         };
         get_event_company_id: {
            Args: {
               target_event_id: string;
            };
            Returns: string | null;
         };
         get_log_account_company_id: {
            Args: {
               target_account_id: string;
            };
            Returns: string | null;
         };
         get_lucky_draw_check_in_stats: {
            Args: {
               p_game_id: string;
            };
            Returns: {
               total: number;
               checked_in: number;
            }[];
         };
         get_my_role: { Args: never; Returns: string };
         update_attendant_representative: {
            Args: {
               p_game_id: string;
               p_attendant_id: string;
               p_has_rep_salutation?: boolean;
               p_rep_salutation?: string | null;
               p_representative?: string | null;
               p_rep_phone?: string | null;
            };
            Returns: Json;
         };
      };
      Enums: {
         account_role: 'SUPER_ADMIN' | 'ADMIN' | 'FIELD_STAFF' | 'GUARD' | 'NOT_ASSIGNED';
         check_in_method_type: 'QR_SCAN' | 'MANUAL_SEARCH';
         company_status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
         email_status_type: 'NOT_SENT' | 'SENDING' | 'SENT' | 'FAILED';
         event_status: 'DRAFT' | 'UPCOMING' | 'ONGOING' | 'COMPLETED' | 'CANCELLED';
         game_status: 'PENDING' | 'READY' | 'LIVE' | 'FINISHED';
         game_type: 'LUCKY_DRAW';
         log_action_type:
            | 'AUTH_LOGIN'
            | 'ACCOUNT_CREATE'
            | 'EMAIL_BATCH_SEND'
            | 'CHECKIN_QR_SCAN'
            | 'CHECKIN_MANUAL_SEARCH'
            | 'PRIZE_DRAWN'
            | 'REPORT_EXPORT'
            | 'ATTENDANT_GUARD_EDIT'
            | 'ATTENDANT_SELF_SERVICE_CONFIRM'
            | 'ATTENDANT_SELF_SERVICE_UPDATE';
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

export type CompositeTypes<
   PublicCompositeTypeNameOrOptions extends
      | keyof DefaultSchema['CompositeTypes']
      | { schema: keyof DatabaseWithoutInternals },
   CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
      schema: keyof DatabaseWithoutInternals;
   }
      ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes']
      : never = never,
> = PublicCompositeTypeNameOrOptions extends {
   schema: keyof DatabaseWithoutInternals;
}
   ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes'][CompositeTypeName]
   : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema['CompositeTypes']
     ? DefaultSchema['CompositeTypes'][PublicCompositeTypeNameOrOptions]
     : never;

export const Constants = {
   public: {
      Enums: {
         account_role: ['SUPER_ADMIN', 'ADMIN', 'FIELD_STAFF', 'GUARD', 'NOT_ASSIGNED'],
         check_in_method_type: ['QR_SCAN', 'MANUAL_SEARCH'],
         company_status: ['ACTIVE', 'INACTIVE', 'SUSPENDED'],
         email_status_type: ['NOT_SENT', 'SENDING', 'SENT', 'FAILED'],
         event_status: ['DRAFT', 'UPCOMING', 'ONGOING', 'COMPLETED', 'CANCELLED'],
         game_status: ['PENDING', 'READY', 'LIVE', 'FINISHED'],
         game_type: ['LUCKY_DRAW'],
         log_action_type: [
            'AUTH_LOGIN',
            'ACCOUNT_CREATE',
            'EMAIL_BATCH_SEND',
            'CHECKIN_QR_SCAN',
            'CHECKIN_MANUAL_SEARCH',
            'PRIZE_DRAWN',
            'REPORT_EXPORT',
            'ATTENDANT_GUARD_EDIT',
            'ATTENDANT_SELF_SERVICE_CONFIRM',
            'ATTENDANT_SELF_SERVICE_UPDATE',
         ],
      },
   },
} as const;
