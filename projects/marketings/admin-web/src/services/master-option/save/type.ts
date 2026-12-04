export type MasterOptionCategory = AdminWeb.Database.Master_Option_Category;
export type I18nLabel = AdminWeb.Database.I18nLabel;

export interface Request {
   id?: string;
   category: MasterOptionCategory;
   code: string;
   labelI18n: I18nLabel;
   color: string | null;
   orderIndex: number;
   isActive: boolean;
}

export interface Response {
   option: AdminWeb.Database.MasterOption;
}

export type Service = (request: Request) => AdminWeb.Utilities.Trycatch.ResultAsync<Response>;
