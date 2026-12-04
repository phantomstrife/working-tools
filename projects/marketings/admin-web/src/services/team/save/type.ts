export interface Request {
   id?: string;
   name: string;
   slug: string;
   description: string | null;
   isActive: boolean;
}

export interface Response {
   team: AdminWeb.Database.Team;
}

export type Service = (request: Request) => AdminWeb.Utilities.Trycatch.ResultAsync<Response>;
