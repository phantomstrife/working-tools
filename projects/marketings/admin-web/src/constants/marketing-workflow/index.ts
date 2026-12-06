import type * as Types from './type';

export const ACCOUNT_ROLES: readonly Types.AccountRole[] = ['super_admin', 'leader', 'member'] as const;

export const MASTER_OPTION_CATEGORIES: readonly Types.MasterOptionCategory[] = [
   'brand',
   'submit_type',
   'member_role',
   'content_format',
   'sticky_note_status',
   'submission_status',
] as const;

export const ACTIVE_MASTER_OPTION_CATEGORIES: readonly Types.MasterOptionCategory[] = [
   'content_format',
   'sticky_note_status',
   'submission_status',
] as const;

export const STORAGE_PROVIDERS: readonly Types.StorageProviderType[] = ['supabase', 's3'] as const;

export const TASK_PRIORITIES: readonly AdminWeb.Database.Task_Priority[] = [
   'low',
   'medium',
   'high',
   'urgent',
] as const;

export const TASK_TYPES: readonly AdminWeb.Database.Task_Type[] = [
   'task',
   'content',
   'design',
   'video',
   'review',
   'bug',
] as const;

export const TRANSITION_REQUIRED_FIELDS: readonly Types.TransitionRequiredField[] = [
   'attachment',
   'notes',
   'air_date',
   'checklist_complete',
   'reviewer',
] as const;

export const DEFAULT_KANBAN_COLUMN_SLUGS: readonly Types.DefaultKanbanColumnSlug[] = [
   'todo',
   'in_progress',
   'submitted',
   'revision',
   'done',
] as const;

export const COLOR_SWATCHES = [
   '#64748b',
   '#0036e5',
   '#2563eb',
   '#0089ea',
   '#0092b8',
   '#0d9488',
   '#16a34a',
   '#d97706',
   '#e11d48',
   '#db2777',
   '#7c3aed',
   '#171717',
] as const;

export const SNAKE_CASE_REGEX = /^[a-z][a-z0-9_]*$/;
export const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const DB_ERROR_CODES = {
   TRANSITION_NOT_ALLOWED: 'TRANSITION_NOT_ALLOWED',
   REQUIRED_TRANSITION_DATA_MISSING_PREFIX: 'REQUIRED_TRANSITION_DATA_MISSING:',
   MEMBER_FIELD_UPDATE_FORBIDDEN: 'MEMBER_FIELD_UPDATE_FORBIDDEN',
   ACCOUNT_PRIVILEGED_FIELD_FORBIDDEN: 'ACCOUNT_PRIVILEGED_FIELD_FORBIDDEN',
   STICKY_NOTE_SUBMISSION_REQUIRED_FOR_LEADER: 'STICKY_NOTE_SUBMISSION_REQUIRED_FOR_LEADER',
   TASK_STICKY_NOTE_REQUIRED_FOR_LEADER: 'TASK_STICKY_NOTE_REQUIRED_FOR_LEADER',
   TEAM_MISMATCH_WITH_SUBMISSION: 'TEAM_MISMATCH_WITH_SUBMISSION',
   TEAM_MISMATCH_WITH_STICKY_NOTE: 'TEAM_MISMATCH_WITH_STICKY_NOTE',
} as const;

export const getLocalizedLabel: Types.Get_Localized_Label = (labelI18n, locale = 'vi', fallback = '') => {
   if (!labelI18n) {
      return fallback;
   }

   return labelI18n[locale] || labelI18n.en || labelI18n.vi || fallback;
};

export const resolveI18nLabel: Types.Get_Localized_Label = getLocalizedLabel;

export const toSlug: Types.String_Transform = (value) => {
   return value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'd')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
};

export const toSnakeCase: Types.String_Transform = (value) => {
   return value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'd')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .replace(/^([0-9])/, 'opt_$1');
};

export const parseTransitionError: Types.Parse_Transition_Error = (message) => {
   if (message.includes(DB_ERROR_CODES.TRANSITION_NOT_ALLOWED)) {
      return {
         kind: 'TRANSITION_NOT_ALLOWED',
         rawMessage: message,
      };
   }

   const prefixIndex = message.indexOf(DB_ERROR_CODES.REQUIRED_TRANSITION_DATA_MISSING_PREFIX);
   if (prefixIndex !== -1) {
      const extracted = message
         .slice(prefixIndex + DB_ERROR_CODES.REQUIRED_TRANSITION_DATA_MISSING_PREFIX.length)
         .trim()
         .split(/\s+/)[0] as Types.TransitionRequiredField;

      return {
         kind: 'REQUIRED_FIELD_MISSING',
         missingField: TRANSITION_REQUIRED_FIELDS.includes(extracted) ? extracted : undefined,
         rawMessage: message,
      };
   }

   if (message.includes(DB_ERROR_CODES.MEMBER_FIELD_UPDATE_FORBIDDEN)) {
      return {
         kind: 'MEMBER_FIELD_FORBIDDEN',
         rawMessage: message,
      };
   }

   return {
      kind: 'UNKNOWN',
      rawMessage: message,
   };
};
