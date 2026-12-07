import { z } from 'zod';

export const MAX_UPLOAD_SIZE_BYTES = 50 * 1024 * 1024;

export const externalLinkSchema = z.object({
   fileName: z.string().trim().max(160).optional(),
   externalUrl: z
      .string()
      .trim()
      .refine((value) => /^https?:\/\/.+/i.test(value), {
         message: 'invalid_url',
      }),
});

export function formatFileSize(bytes: number | null): string {
   if (bytes === null || !Number.isFinite(bytes) || bytes <= 0) {
      return '';
   }

   if (bytes < 1024) {
      return `${bytes} B`;
   }

   const kb = bytes / 1024;
   if (kb < 1024) {
      return `${kb.toFixed(1)} KB`;
   }

   const mb = kb / 1024;
   return `${mb.toFixed(1)} MB`;
}

export function resolveAttachmentKind(
   mimeType: string | null,
   isExternalLink: boolean,
): 'link' | 'image' | 'video' | 'document' | 'file' {
   if (isExternalLink) {
      return 'link';
   }

   const mime = (mimeType ?? '').toLowerCase();
   if (mime.startsWith('image/')) {
      return 'image';
   }
   if (mime.startsWith('video/')) {
      return 'video';
   }
   if (mime.includes('pdf') || mime.includes('document') || mime.includes('sheet') || mime.includes('presentation')) {
      return 'document';
   }

   return 'file';
}
