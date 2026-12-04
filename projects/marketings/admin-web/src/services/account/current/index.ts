import { getServerClient } from '@admin-web/adapters/supabase/server';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import { ACCOUNT_COLUMNS } from './constants';

import type * as Types from './type';

export const useServicesAccountCurrent: Types.Service = async (request = {}) => {
   const { proxyResponse } = request;

   const result = await trycatchAsync(async () => {
      const supabase = await getServerClient(proxyResponse);
      const auth = await supabase.auth.getUser();
      const user = auth.data.user;

      if (auth.error || !user) {
         throw new Error('services.account.unauthenticated');
      }

      const [accountQuery, assignmentsQuery] = await Promise.all([
         supabase.from('account').select(ACCOUNT_COLUMNS).eq('id', user.id).single(),
         supabase
            .from('team_account')
            .select('team_id, team!inner(is_active)')
            .eq('account_id', user.id)
            .eq('team.is_active', true),
      ]);

      if (accountQuery.error || !accountQuery.data) {
         throw new Error('services.account.not_found');
      }

      if (!accountQuery.data.is_active) {
         throw new Error('services.account.deactivated');
      }

      if (assignmentsQuery.error) {
         throw new Error(assignmentsQuery.error.message);
      }

      const teamIds = Array.from(new Set((assignmentsQuery.data ?? []).map((row) => row.team_id)));
      const role = accountQuery.data.role;

      return {
         account: accountQuery.data,
         teamIds,
         role,
         isSuperAdmin: role === 'super_admin',
         isLeader: role === 'leader',
         isMember: role === 'member',
      };
   });

   return result;
};

export const getCurrentAccount: Types.Service = useServicesAccountCurrent;
