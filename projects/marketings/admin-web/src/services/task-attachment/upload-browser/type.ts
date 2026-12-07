export interface Request {
   taskId: string;
   file: File;
   preferDirectUpload?: boolean;
}

export interface Response {
   attachment: AdminWeb.Features.TaskAttachment.AttachmentItem;
}

export type Browser_Service = (request: Request) => AdminWeb.Utilities.Trycatch.ResultAsync<Response>;
