export type TransitionRequiredField = AdminWeb.Database.TransitionRequiredField;
export type I18nLabel = AdminWeb.Database.I18nLabel;

export interface Request {
   id?: string;
   teamId: string | null;
   fromColumnId: string;
   toColumnId: string;
   allowedRoles: string[];
   requiredFields: TransitionRequiredField[];
   popupPromptI18n: I18nLabel | null;
   isActive: boolean;
}

export interface Response {
   transition: AdminWeb.Database.KanbanTransition;
}

export type Service = (request: Request) => AdminWeb.Utilities.Trycatch.ResultAsync<Response>;
