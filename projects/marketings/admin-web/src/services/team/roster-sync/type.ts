export interface Request {
   teamId: string;
   accountIds: string[];
}

export interface Response {
   teamId: string;
   count: number;
}

export type Service = (request: Request) => AdminWeb.Utilities.Trycatch.ResultAsync<Response>;
