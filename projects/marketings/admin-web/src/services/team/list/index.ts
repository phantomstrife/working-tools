import { getServerClient } from '@admin-web/adapters/supabase/server';
import { getCurrentAccount } from '@admin-web/services/account/current';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

export const useServicesTeamList: Types.Service = async () => {
   const result = await trycatchAsync(async () => {
      const caller = await getCurrentAccount();

      if (caller.error || !caller.data.isSuperAdmin) {
         throw new Error('services.account.access_denied');
      }

      const supabase = await getServerClient();

      const [teamsQuery, accountsQuery, assignmentsQuery, teamColumnsQuery] = await Promise.all([
         supabase.from('team').select('*').order('created_at', { ascending: false }),
         supabase
            .from('account')
            .select('id, email, full_name, role, is_active')
            .order('full_name', { ascending: true }),
         supabase.from('team_account').select('team_id, account_id'),
         supabase.from('team_kanban_column').select('team_id, is_active').eq('is_active', true),
      ]);

      if (teamsQuery.error) {
         throw new Error(teamsQuery.error.message);
      }

      if (accountsQuery.error) {
         throw new Error(accountsQuery.error.message);
      }

      if (assignmentsQuery.error) {
         throw new Error(assignmentsQuery.error.message);
      }

      if (teamColumnsQuery.error) {
         throw new Error(teamColumnsQuery.error.message);
      }

      const accountMap = new Map<string, Types.RosterMember>(
         (accountsQuery.data ?? []).map((acc) => [acc.id, acc]),
      );

      const membersByTeam = new Map<string, Types.RosterMember[]>();
      for (const row of assignmentsQuery.data ?? []) {
         const member = accountMap.get(row.account_id);
         if (!member) {
            continue;
         }
         const list = membersByTeam.get(row.team_id) ?? [];
         list.push(member);
         membersByTeam.set(row.team_id, list);
      }

      const activeColsByTeam = new Map<string, number>();
      for (const col of teamColumnsQuery.data ?? []) {
         activeColsByTeam.set(col.team_id, (activeColsByTeam.get(col.team_id) ?? 0) + 1);
      }

      const teams: Types.TeamWithDetails[] = (teamsQuery.data ?? []).map((team) => ({
         ...team,
         members: membersByTeam.get(team.id) ?? [],
         activeColumnCount: activeColsByTeam.get(team.id) ?? 0,
      }));

      return {
         teams,
         accounts: accountsQuery.data ?? [],
      };
   });

   return result;
};
