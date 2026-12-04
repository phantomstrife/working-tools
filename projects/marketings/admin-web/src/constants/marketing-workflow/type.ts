export type AccountRole = AdminWeb.Database.Account_Role;
export type MasterOptionCategory = AdminWeb.Database.Master_Option_Category;
export type StorageProviderType = AdminWeb.Database.Storage_Provider_Type;
export type TransitionRequiredField = AdminWeb.Database.TransitionRequiredField;
export type I18nLabel = AdminWeb.Database.I18nLabel;
export type SupportedLocale = AdminWeb.Database.SupportedLocale;

export type DefaultKanbanColumnSlug = 'todo' | 'in_progress' | 'submitted' | 'revision' | 'done';

export interface ParsedTransitionError {
   kind: 'TRANSITION_NOT_ALLOWED' | 'REQUIRED_FIELD_MISSING' | 'MEMBER_FIELD_FORBIDDEN' | 'UNKNOWN';
   missingField?: TransitionRequiredField;
   rawMessage: string;
}

export type Get_Localized_Label = (
   labelI18n: I18nLabel | null | undefined,
   locale?: SupportedLocale,
   fallback?: string,
) => string;

export type Parse_Transition_Error = (message: string) => ParsedTransitionError;
export type String_Transform = (value: string) => string;
