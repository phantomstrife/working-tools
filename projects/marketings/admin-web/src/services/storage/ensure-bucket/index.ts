'use server';

import { revalidatePath } from 'next/cache';

import { getStorageService } from '@admin-web/adapters/storage';
import { getCurrentAccount } from '@admin-web/services/account/current';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

export const useServicesStorageEnsureBucket: Types.Service = async () => {
   const result = await trycatchAsync(async () => {
      const caller = await getCurrentAccount();

      if (caller.error || !caller.data.isSuperAdmin) {
         throw new Error('services.account.access_denied');
      }

      const storage = getStorageService();

      if (!storage.ensureBucket) {
         throw new Error('services.storage.ensure_bucket_unsupported');
      }

      const ensured = await storage.ensureBucket();
      const health = await storage.checkHealth();

      revalidatePath('/admin');

      return {
         created: ensured.created,
         bucket: ensured.bucket,
         health,
      };
   });

   return result;
};
