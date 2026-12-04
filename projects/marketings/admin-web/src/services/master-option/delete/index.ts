'use server';

import { revalidatePath } from 'next/cache';

import { getServerClient } from '@admin-web/adapters/supabase/server';
import { getCurrentAccount } from '@admin-web/services/account/current';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

export const useServicesMasterOptionDelete: Types.Service = async (request) => {
   const { id } = request;

   const result = await trycatchAsync(async () => {
      const caller = await getCurrentAccount();

      if (caller.error || !caller.data.isSuperAdmin) {
         throw new Error('services.account.access_denied');
      }

      const supabase = await getServerClient();
      const deleted = await supabase.from('master_option').delete().eq('id', id);

      if (deleted.error) {
         if (deleted.error.code === '23503') {
            throw new Error('services.master_option.in_use_deactivate_instead');
         }
         throw new Error(deleted.error.message);
      }

      revalidatePath('/admin');
      revalidatePath('/admin/master-options');

      return {
         id,
      };
   });

   return result;
};
