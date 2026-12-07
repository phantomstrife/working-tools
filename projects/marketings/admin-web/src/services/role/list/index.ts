'use server';

import { getServerClient } from '@admin-web/adapters/supabase/server';
import { getCurrentAccount } from '@admin-web/services/account/current';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

export const useServicesRoleList: Types.Service = async () => {
   const result = await trycatchAsync(async () => {
      const caller = await getCurrentAccount();

      if (caller.error || !caller.data.isSuperAdmin) {
         throw new Error('services.account.access_denied');
      }

      const supabase = await getServerClient();

      const [rolesQuery, accountsQuery] = await Promise.all([
         supabase
            .from('workspace_role')
            .select('*')
            .order('order_index', { ascending: true })
            .order('created_at', { ascending: true }),
         supabase.from('account').select('role_code'),
      ]);

      if (rolesQuery.error) {
         throw new Error(rolesQuery.error.message || 'Failed to load workspace roles.');
      }

      const usageMap = new Map<string, number>();
      (accountsQuery.data ?? []).forEach((acc) => {
         const code = acc.role_code || 'member';
         usageMap.set(code, (usageMap.get(code) ?? 0) + 1);
      });

      const roles: Types.RoleWithUsage[] = (rolesQuery.data ?? []).map((role) => ({
         ...role,
         accountCount: usageMap.get(role.code) ?? 0,
      }));

      return {
         roles,
      };
   });

   return result;
};
