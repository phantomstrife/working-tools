export interface RegisterFileRequest {
   mode: 'file';
   taskId: string;
   storageProvider: AdminWeb.Database.Storage_Provider_Type;
   storageKey: string;
   fileName: string;
   mimeType?: string | null;
   fileSize?: number | null;
   externalUrl?: string | null;
}

export interface RegisterExternalLinkRequest {
   mode: 'external_link';
   taskId: string;
   fileName: string;
   externalUrl: string;
}

export type Request = RegisterFileRequest | RegisterExternalLinkRequest;

export interface Response {
   attachment: AdminWeb.Features.TaskAttachment.AttachmentItem;
}

export type Service = (request: Request) => AdminWeb.Utilities.Trycatch.ResultAsync<Response>;
