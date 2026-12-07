export interface Request {
   taskId: string;
   includeSignedUrls?: boolean;
}

export interface Response {
   attachments: AdminWeb.Features.TaskAttachment.AttachmentItem[];
}

export type Service = (request: Request) => AdminWeb.Utilities.Trycatch.ResultAsync<Response>;
