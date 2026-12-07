export interface Request {
   taskId: string;
   fileName: string;
   mimeType: string;
   fileSize: number;
}

export interface Response {
   upload: AdminWeb.Storage.SignedUploadPayload;
}

export type Service = (request: Request) => AdminWeb.Utilities.Trycatch.ResultAsync<Response>;
