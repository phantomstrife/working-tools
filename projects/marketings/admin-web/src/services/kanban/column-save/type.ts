export type I18nLabel = AdminWeb.Database.I18nLabel;

export interface Request {
   id?: string;
   slug: string;
   labelI18n: I18nLabel;
   color: string;
   defaultOrderIndex: number;
   isSubmitColumn: boolean;
   isTerminal: boolean;
   isActive: boolean;
}

export interface Response {
   column: AdminWeb.Database.KanbanColumn;
}

export type Service = (request: Request) => AdminWeb.Utilities.Trycatch.ResultAsync<Response>;
