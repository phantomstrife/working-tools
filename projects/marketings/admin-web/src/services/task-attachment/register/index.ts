'use server';

import { broadcastWorkflowEvent } from '@admin-web/adapters/realtime';
import {
   buildExternalAttachmentKey,
   getActiveStorageProvider,
   validateAttachmentMeta,
} from '@admin-web/adapters/storage';
import {
   assertCanAccessTask,
   enrichTaskAttachments,
   isValidExternalUrl,
} from '@admin-web/services/task-attachment/helpers';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

export const useServicesTaskAttachmentRegister: Types.Service = async (request) => {
   const result = await trycatchAsync(async () => {
      const { caller, supabase, task } = await assertCanAccessTask(request.taskId);

      let insertPayload: AdminWeb.Database.TaskAttachmentInsert;

      if (request.mode === 'external_link') {
         const trimmedUrl = request.externalUrl.trim();
         if (!isValidExternalUrl(trimmedUrl)) {
            throw new Error('services.task_attachment.invalid_external_url');
         }

         const trimmedName = request.fileName.trim() || trimmedUrl;

         insertPayload = {
            task_id: task.id,
            uploaded_by: caller.account.id,
            storage_provider: getActiveStorageProvider(),
            storage_key: buildExternalAttachmentKey(),
            file_name: trimmedName,
            mime_type: 'text/uri-list',
            file_size: null,
            external_url: trimmedUrl,
         };
      } else {
         const validation = validateAttachmentMeta({
            fileName: request.fileName,
            mimeType: request.mimeType,
            fileSize: request.fileSize,
         });

         if (!validation.valid) {
            throw new Error(validation.errorKey);
         }

         const expectedPrefix = `teams/${task.team_id}/tasks/${task.id}/`;
         if (!request.storageKey.startsWith(expectedPrefix)) {
            throw new Error('services.task_attachment.invalid_storage_key');
         }

         const optionalUrl = request.externalUrl?.trim() || null;
         if (optionalUrl && !isValidExternalUrl(optionalUrl)) {
            throw new Error('services.task_attachment.invalid_external_url');
         }

         insertPayload = {
            task_id: task.id,
            uploaded_by: caller.account.id,
            storage_provider: request.storageProvider,
            storage_key: request.storageKey,
            file_name: request.fileName.trim(),
            mime_type: request.mimeType?.trim() || 'application/octet-stream',
            file_size: typeof request.fileSize === 'number' ? Math.trunc(request.fileSize) : null,
            external_url: optionalUrl,
         };
      }

      const inserted = await supabase.from('task_attachment').insert(insertPayload).select('*').single();

      if (inserted.error || !inserted.data) {
         throw new Error(inserted.error?.message || 'services.task_attachment.register_failed');
      }

      const [enriched] = await enrichTaskAttachments(supabase, [inserted.data]);

      await broadcastWorkflowEvent({
         teamId: task.team_id,
         memberIds: [task.assignee_id],
         event: 'task_attachment_changed',
         payload: {
            taskId: task.id,
            teamId: task.team_id,
            delta: 1,
            actorId: caller.account.id,
         },
      });

      return {
         attachment: enriched,
      };
   });

   return result;
};
