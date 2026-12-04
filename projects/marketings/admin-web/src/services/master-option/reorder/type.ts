export type MasterOptionCategory = AdminWeb.Database.Master_Option_Category;

export interface Request {
   category: MasterOptionCategory;
   id: string;
   direction: 'up' | 'down';
}

export interface Response {
   success: true;
}

export type Service = (request: Request) => AdminWeb.Utilities.Trycatch.ResultAsync<Response>;
