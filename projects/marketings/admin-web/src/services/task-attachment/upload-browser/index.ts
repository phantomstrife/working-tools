'use client';

import { getBrowserClient } from '@admin-web/adapters/supabase/browser';
import { useServicesTaskAttachmentPresignUpload } from '@admin-web/services/task-attachment/presign-upload';
import { useServicesTaskAttachmentRegister } from '@admin-web/services/task-attachment/register';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

const SERVER_PROXY_LIMIT_BYTES = 10 * 1024 * 1024;

async function uploadViaServerRoute(taskId: string, file: File): Promise<Types.Response> {
   const formData = new FormData();
   formData.append('taskId', taskId);
   formData.append('file', file);

   const response = await fetch('/api/task-attachments/upload', {
      method: 'POST',
      body: formData,
   });

   const payload = (await response.json().catch(() => null)) as {
      error?: boolean;
      message?: string;
      data?: Types.Response;
   } | null;

   if (!response.ok || !payload || payload.error || !payload.data) {
      throw new Error(payload?.message || 'services.task_attachment.upload_failed');
   }

   return payload.data;
}

export const useServicesTaskAttachmentUploadBrowser: Types.Browser_Service = async (request) => {
   const { taskId, file, preferDirectUpload = true } = request;

   const result = await trycatchAsync(async () => {
      const mimeType = file.type || 'application/octet-stream';

      if (!preferDirectUpload && file.size <= SERVER_PROXY_LIMIT_BYTES) {
         return uploadViaServerRoute(taskId, file);
      }

      const presigned = await useServicesTaskAttachmentPresignUpload({
         taskId,
         fileName: file.name,
         mimeType,
         fileSize: file.size,
      });

      if (presigned.error) {
         throw new Error(presigned.message);
      }

      const { upload } = presigned.data;

      const directUpload = await trycatchAsync(async () => {
         if (upload.provider === 'supabase' && upload.token) {
            const supabase = getBrowserClient();
            const uploaded = await supabase.storage
               .from(upload.bucket)
               .uploadToSignedUrl(upload.storageKey, upload.token, file, {
                  contentType: mimeType,
                  upsert: false,
               });

            if (uploaded.error) {
               throw new Error(uploaded.error.message || 'services.task_attachment.upload_failed');
            }

            return;
         }

         const putResponse = await fetch(upload.uploadUrl, {
            method: upload.method,
            headers: upload.headers,
            body: file,
         });

         if (!putResponse.ok) {
            throw new Error(`Storage upload failed (${putResponse.status}).`);
         }
      });

      if (directUpload.error) {
         if (file.size <= SERVER_PROXY_LIMIT_BYTES) {
            return uploadViaServerRoute(taskId, file);
         }

         throw new Error(directUpload.message || 'services.task_attachment.upload_failed');
      }

      const registered = await useServicesTaskAttachmentRegister({
         mode: 'file',
         taskId,
         storageProvider: upload.provider,
         storageKey: upload.storageKey,
         fileName: file.name,
         mimeType,
         fileSize: file.size,
      });

      if (registered.error) {
         throw new Error(registered.message);
      }

      return {
         attachment: registered.data.attachment,
      };
   });

   return result;
};
