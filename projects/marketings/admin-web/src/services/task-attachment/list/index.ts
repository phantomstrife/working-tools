'use server';

import { getStorageService } from '@admin-web/adapters/storage';
import { assertCanAccessTask, enrichTaskAttachments } from '@admin-web/services/task-attachment/helpers';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

export const useServicesTaskAttachmentList: Types.Service = async (request) => {
   const { taskId, includeSignedUrls = false } = request;

   const result = await trycatchAsync(async () => {
      const { supabase, task } = await assertCanAccessTask(taskId);

      const query = await supabase
         .from('task_attachment')
         .select('*')
         .eq('task_id', task.id)
         .order('created_at', { ascending: false });

      if (query.error) {
         throw new Error(query.error.message || 'Failed to load task attachments.');
      }

      const enriched = await enrichTaskAttachments(supabase, query.data ?? []);

      if (!includeSignedUrls || enriched.length === 0) {
         return {
            attachments: enriched,
         };
      }

      const withUrls = await Promise.all(
         enriched.map(async (item) => {
            if (item.isExternalLink && item.external_url) {
               return {
                  ...item,
                  downloadUrl: item.external_url,
               };
            }

            const signed = await trycatchAsync(async () => {
               const storage = getStorageService(item.storage_provider);
               return storage.createSignedDownloadUrl({
                  key: item.storage_key,
                  fileName: item.file_name,
               });
            });

            return {
               ...item,
               downloadUrl: signed.error ? undefined : signed.data.url,
            };
         }),
      );

      return {
         attachments: withUrls,
      };
   });

   return result;
};
