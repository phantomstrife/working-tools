'use server';

import { broadcastWorkflowEvent } from '@admin-web/adapters/realtime';
import { getStorageService, isExternalAttachmentKey } from '@admin-web/adapters/storage';
import { getServerClient } from '@admin-web/adapters/supabase/server';
import { getCurrentAccount } from '@admin-web/services/account/current';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

export const useServicesTaskAttachmentDelete: Types.Service = async (request) => {
   const { attachmentId } = request;

   const result = await trycatchAsync(async () => {
      const caller = await getCurrentAccount();

      if (caller.error) {
         throw new Error('services.account.unauthenticated');
      }

      const supabase = await getServerClient();
      const existingQuery = await supabase
         .from('task_attachment')
         .select('*')
         .eq('id', attachmentId.trim())
         .maybeSingle();

      if (existingQuery.error) {
         throw new Error(existingQuery.error.message || 'Failed to read attachment.');
      }

      const existing = existingQuery.data;
      if (!existing) {
         throw new Error('services.task_attachment.not_found');
      }

      if (caller.data.isMember && existing.uploaded_by !== caller.data.account.id) {
         throw new Error('services.task_attachment.access_denied');
      }

      const parentTaskQuery = await supabase
         .from('task')
         .select('id, team_id, assignee_id')
         .eq('id', existing.task_id)
         .maybeSingle();

      const deleted = await supabase
         .from('task_attachment')
         .delete()
         .eq('id', existing.id)
         .select('id')
         .maybeSingle();

      if (deleted.error || !deleted.data) {
         throw new Error(deleted.error?.message || 'services.task_attachment.access_denied');
      }

      if (!isExternalAttachmentKey(existing.storage_key)) {
         await trycatchAsync(async () => {
            const storage = getStorageService(existing.storage_provider);
            await storage.deleteObject({ key: existing.storage_key });
         });
      }

      if (parentTaskQuery.data) {
         await broadcastWorkflowEvent({
            teamId: parentTaskQuery.data.team_id,
            memberIds: [parentTaskQuery.data.assignee_id],
            event: 'task_attachment_changed',
            payload: {
               taskId: parentTaskQuery.data.id,
               teamId: parentTaskQuery.data.team_id,
               delta: -1,
               actorId: caller.data.account.id,
            },
         });
      }

      return {
         id: existing.id,
         taskId: existing.task_id,
      };
   });

   return result;
};
