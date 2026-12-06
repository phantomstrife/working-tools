'use server';

import { getStorageService, isExternalAttachmentKey } from '@admin-web/adapters/storage';
import { getServerClient } from '@admin-web/adapters/supabase/server';
import { getCurrentAccount } from '@admin-web/services/account/current';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

export const useServicesTaskAttachmentSignDownload: Types.Service = async (request) => {
   const { attachmentId, expiresInSeconds } = request;

   const result = await trycatchAsync(async () => {
      const caller = await getCurrentAccount();

      if (caller.error) {
         throw new Error('services.account.unauthenticated');
      }

      const supabase = await getServerClient();
      const query = await supabase
         .from('task_attachment')
         .select('*')
         .eq('id', attachmentId.trim())
         .maybeSingle();

      if (query.error) {
         throw new Error(query.error.message || 'Failed to read attachment.');
      }

      const attachment = query.data;
      if (!attachment) {
         throw new Error('services.task_attachment.not_found');
      }

      if (isExternalAttachmentKey(attachment.storage_key) && attachment.external_url) {
         return {
            url: attachment.external_url,
            fileName: attachment.file_name,
            isExternalLink: true,
            expiresInSeconds: null,
         };
      }

      const storage = getStorageService(attachment.storage_provider);
      const signed = await storage.createSignedDownloadUrl({
         key: attachment.storage_key,
         fileName: attachment.file_name,
         expiresInSeconds,
      });

      return {
         url: signed.url,
         fileName: attachment.file_name,
         isExternalLink: false,
         expiresInSeconds: signed.expiresInSeconds,
      };
   });

   return result;
};
