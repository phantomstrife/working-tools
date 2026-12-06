'use server';

import {
   buildTaskAttachmentStorageKey,
   getStorageService,
   validateAttachmentMeta,
} from '@admin-web/adapters/storage';
import { assertCanAccessTask } from '@admin-web/services/task-attachment/helpers';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

export const useServicesTaskAttachmentPresignUpload: Types.Service = async (request) => {
   const { taskId, fileName, mimeType, fileSize } = request;

   const result = await trycatchAsync(async () => {
      const { task } = await assertCanAccessTask(taskId);

      const validation = validateAttachmentMeta({
         fileName,
         mimeType,
         fileSize,
      });

      if (!validation.valid) {
         throw new Error(validation.errorKey);
      }

      const storageKey = buildTaskAttachmentStorageKey({
         teamId: task.team_id,
         taskId: task.id,
         fileName,
      });

      const storage = getStorageService();
      const signed = await storage.createSignedUploadUrl({
         key: storageKey,
         contentType: mimeType || 'application/octet-stream',
      });

      return {
         upload: {
            provider: signed.provider,
            bucket: signed.bucket,
            storageKey: signed.key,
            uploadUrl: signed.uploadUrl,
            method: signed.method,
            headers: signed.headers,
            token: signed.token,
            expiresInSeconds: signed.expiresInSeconds,
         },
      };
   });

   return result;
};
