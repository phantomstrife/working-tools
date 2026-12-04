export interface Request {
   teamId: string;
}

export interface Response {
   count: number;
}

export type Service = (request: Request) => AdminWeb.Utilities.Trycatch.ResultAsync<Response>;
