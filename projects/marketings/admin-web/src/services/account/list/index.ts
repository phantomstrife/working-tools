import { getServerClient } from '@admin-web/adapters/supabase/server';
import { getCurrentAccount } from '@admin-web/services/account/current';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

export const useServicesAccountList: Types.Service = async () => {
   const result = await trycatchAsync(async () => {
      const caller = await getCurrentAccount();

      if (caller.error || !caller.data.isSuperAdmin) {
         throw new Error('services.account.access_denied');
      }

      const supabase = await getServerClient();

      const [accountsQuery, teamsQuery, assignmentsQuery, rolesQuery] = await Promise.all([
         supabase.from('account').select('*').order('created_at', { ascending: false }),
         supabase.from('team').select('id, name, slug, is_active').order('name', { ascending: true }),
         supabase.from('team_account').select('account_id, team_id'),
         supabase
            .from('workspace_role')
            .select('*')
            .order('order_index', { ascending: true })
            .order('created_at', { ascending: true }),
      ]);

      if (accountsQuery.error) {
         throw new Error(accountsQuery.error.message);
      }

      if (teamsQuery.error) {
         throw new Error(teamsQuery.error.message);
      }

      if (assignmentsQuery.error) {
         throw new Error(assignmentsQuery.error.message);
      }

      const roles: Types.WorkspaceRole[] = rolesQuery.error ? [] : (rolesQuery.data ?? []);
      const roleMap = new Map(roles.map((role) => [role.code, role]));

      const teamMap = new Map<string, Types.TeamLite>(
         (teamsQuery.data ?? []).map((team) => [team.id, team]),
      );

      const teamsByAccount = new Map<string, Types.TeamLite[]>();
      for (const row of assignmentsQuery.data ?? []) {
         const team = teamMap.get(row.team_id);
         if (!team) {
            continue;
         }
         const list = teamsByAccount.get(row.account_id) ?? [];
         list.push(team);
         teamsByAccount.set(row.account_id, list);
      }

      const accounts: Types.AccountWithTeams[] = (accountsQuery.data ?? []).map((acc) => {
         const code = acc.role_code || acc.role;
         return {
            ...acc,
            role_code: code,
            roleProfile: roleMap.get(code) ?? null,
            teams: teamsByAccount.get(acc.id) ?? [],
         };
      });

      return {
         accounts,
         teams: teamsQuery.data ?? [],
         roles,
         currentAdminId: caller.data.account.id,
      };
   });

   return result;
};
