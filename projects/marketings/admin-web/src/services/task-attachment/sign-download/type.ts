export interface Request {
   attachmentId: string;
   expiresInSeconds?: number;
}

export interface Response {
   url: string;
   fileName: string;
   isExternalLink: boolean;
   expiresInSeconds: number | null;
}

export type Service = (request: Request) => AdminWeb.Utilities.Trycatch.ResultAsync<Response>;
