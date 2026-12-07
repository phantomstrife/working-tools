'use server';

import { getStorageConfigSummary, getStorageService } from '@admin-web/adapters/storage';
import { getCurrentAccount } from '@admin-web/services/account/current';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

export const useServicesStorageHealth: Types.Service = async () => {
   const result = await trycatchAsync(async () => {
      const caller = await getCurrentAccount();

      if (caller.error || !caller.data.isSuperAdmin) {
         throw new Error('services.account.access_denied');
      }

      const summary = getStorageConfigSummary();
      const storage = getStorageService(summary.provider);
      const health = await storage.checkHealth();

      return {
         health,
         summary,
      };
   });

   return result;
};
