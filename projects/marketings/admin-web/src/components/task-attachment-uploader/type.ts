export type AttachmentItem = AdminWeb.Features.TaskAttachment.AttachmentItem;
export type AccountRole = AdminWeb.Database.Account_Role;

export type UploadMode = 'file' | 'external_link';

export interface Properties {
   taskId: string;
   initialAttachments?: AttachmentItem[];
   currentAccountId?: string;
   currentRole?: AccountRole;
   readOnly?: boolean;
   allowExternalLinks?: boolean;
   compact?: boolean;
   onAttachmentsChange?: (attachments: AttachmentItem[]) => void;
   className?: string;
}

export interface State {
   attachments: AttachmentItem[];
   mode: UploadMode;
   isDragging: boolean;
   isUploading: boolean;
   downloadingId: string | null;
   deletingId: string | null;
   linkName: string;
   linkUrl: string;
   linkError: string;
}
