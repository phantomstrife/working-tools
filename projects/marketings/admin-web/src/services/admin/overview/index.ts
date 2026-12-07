import { getStorageConfigSummary } from '@admin-web/adapters/storage';
import { getServerClient } from '@admin-web/adapters/supabase/server';
import { getCurrentAccount } from '@admin-web/services/account/current';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

export const useServicesAdminOverview: Types.Service = async () => {
   const result = await trycatchAsync(async () => {
      const caller = await getCurrentAccount();

      if (caller.error || !caller.data.isSuperAdmin) {
         throw new Error('services.account.access_denied');
      }

      const supabase = await getServerClient();

      const [accounts, activeAccounts, roles, teams, activeTeams, options, columns, transitions] = await Promise.all([
         supabase.from('account').select('id', { count: 'exact', head: true }),
         supabase.from('account').select('id', { count: 'exact', head: true }).eq('is_active', true),
         supabase.from('workspace_role').select('id', { count: 'exact', head: true }).eq('is_active', true),
         supabase.from('team').select('id', { count: 'exact', head: true }),
         supabase.from('team').select('id', { count: 'exact', head: true }).eq('is_active', true),
         supabase.from('master_option').select('id', { count: 'exact', head: true }),
         supabase.from('kanban_column').select('id', { count: 'exact', head: true }),
         supabase.from('kanban_transition').select('id', { count: 'exact', head: true }).is('team_id', null),
      ]);

      return {
         stats: {
            totalAccounts: accounts.count ?? 0,
            activeAccounts: activeAccounts.count ?? 0,
            totalRoles: roles.count ?? 3,
            totalTeams: teams.count ?? 0,
            activeTeams: activeTeams.count ?? 0,
            totalMasterOptions: options.count ?? 0,
            totalKanbanColumns: columns.count ?? 0,
            totalGlobalTransitions: transitions.count ?? 0,
         },
         storageSummary: getStorageConfigSummary(),
      };
   });

   return result;
};
