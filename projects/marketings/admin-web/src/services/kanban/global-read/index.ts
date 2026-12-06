import { getServerClient } from '@admin-web/adapters/supabase/server';
import { getCurrentAccount } from '@admin-web/services/account/current';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

export const useServicesKanbanGlobalRead: Types.Service = async () => {
   const result = await trycatchAsync(async () => {
      const caller = await getCurrentAccount();

      if (caller.error || !caller.data.isSuperAdmin) {
         throw new Error('services.account.access_denied');
      }

      const supabase = await getServerClient();

      const [columnsQuery, transitionsQuery, rolesQuery] = await Promise.all([
         supabase
            .from('kanban_column')
            .select('*')
            .order('default_order_index', { ascending: true })
            .order('created_at', { ascending: true }),
         supabase
            .from('kanban_transition')
            .select('*')
            .is('team_id', null)
            .order('created_at', { ascending: true }),
         supabase
            .from('workspace_role')
            .select('*')
            .eq('is_active', true)
            .order('order_index', { ascending: true })
            .order('created_at', { ascending: true }),
      ]);

      if (columnsQuery.error) {
         throw new Error(columnsQuery.error.message);
      }

      if (transitionsQuery.error) {
         throw new Error(transitionsQuery.error.message);
      }

      return {
         columns: columnsQuery.data ?? [],
         transitions: transitionsQuery.data ?? [],
         roles: rolesQuery.error ? [] : (rolesQuery.data ?? []),
      };
   });

   return result;
};
