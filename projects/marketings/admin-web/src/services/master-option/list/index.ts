import { getServerClient } from '@admin-web/adapters/supabase/server';
import { getCurrentAccount } from '@admin-web/services/account/current';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

export const useServicesMasterOptionList: Types.Service = async () => {
   const result = await trycatchAsync(async () => {
      const caller = await getCurrentAccount();

      if (caller.error || !caller.data.isSuperAdmin) {
         throw new Error('services.account.access_denied');
      }

      const supabase = await getServerClient();
      const query = await supabase
         .from('master_option')
         .select('*')
         .order('category', { ascending: true })
         .order('order_index', { ascending: true })
         .order('created_at', { ascending: true });

      if (query.error) {
         throw new Error(query.error.message);
      }

      return {
         options: query.data ?? [],
      };
   });

   return result;
};
