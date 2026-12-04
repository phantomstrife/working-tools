export interface Request {
   id: string;
   direction: 'up' | 'down';
}

export interface Response {
   success: true;
}

export type Service = (request: Request) => AdminWeb.Utilities.Trycatch.ResultAsync<Response>;
