import { getServerClient } from '@admin-web/adapters/supabase/server';
import { getCurrentAccount } from '@admin-web/services/account/current';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

export const useServicesTeamWorkflowRead: Types.Service = async (request = {}) => {
   const { teamId } = request;

   const result = await trycatchAsync(async () => {
      const caller = await getCurrentAccount();

      if (caller.error || (!caller.data.isSuperAdmin && !caller.data.permissions.canManageWorkflow)) {
         throw new Error('services.account.access_denied');
      }

      const supabase = await getServerClient();

      let teams: Types.Team[] = [];

      if (caller.data.isSuperAdmin) {
         const teamsQuery = await supabase.from('team').select('*').order('name', { ascending: true });
         if (teamsQuery.error) {
            throw new Error(teamsQuery.error.message);
         }
         teams = teamsQuery.data ?? [];
      } else if (caller.data.teamIds.length > 0) {
         const teamsQuery = await supabase
            .from('team')
            .select('*')
            .in('id', caller.data.teamIds)
            .eq('is_active', true)
            .order('name', { ascending: true });

         if (teamsQuery.error) {
            throw new Error(teamsQuery.error.message);
         }
         teams = teamsQuery.data ?? [];
      }

      if (teamId && !caller.data.isSuperAdmin && !caller.data.teamIds.includes(teamId)) {
         throw new Error('services.account.access_denied');
      }

      const selectedTeam = teamId
         ? (teams.find((item) => item.id === teamId) ?? null)
         : (teams[0] ?? null);

      if (teamId && !selectedTeam) {
         throw new Error('services.team.not_found');
      }

      const [globalColsQuery, globalTransQuery, rolesQuery] = await Promise.all([
         supabase
            .from('kanban_column')
            .select('*')
            .eq('is_active', true)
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

      if (globalColsQuery.error) {
         throw new Error(globalColsQuery.error.message);
      }

      if (globalTransQuery.error) {
         throw new Error(globalTransQuery.error.message);
      }

      const roles: Types.WorkspaceRole[] = rolesQuery.error ? [] : (rolesQuery.data ?? []);

      if (!selectedTeam) {
         return {
            teams,
            selectedTeam: null,
            globalColumns: globalColsQuery.data ?? [],
            teamColumns: [],
            globalTransitions: globalTransQuery.data ?? [],
            teamTransitions: [],
            roles,
         };
      }

      const [teamColsQuery, teamTransQuery] = await Promise.all([
         supabase
            .from('team_kanban_column')
            .select('*')
            .eq('team_id', selectedTeam.id)
            .order('order_index', { ascending: true }),
         supabase
            .from('kanban_transition')
            .select('*')
            .eq('team_id', selectedTeam.id)
            .order('created_at', { ascending: true }),
      ]);

      if (teamColsQuery.error) {
         throw new Error(teamColsQuery.error.message);
      }

      if (teamTransQuery.error) {
         throw new Error(teamTransQuery.error.message);
      }

      return {
         teams,
         selectedTeam,
         globalColumns: globalColsQuery.data ?? [],
         teamColumns: teamColsQuery.data ?? [],
         globalTransitions: globalTransQuery.data ?? [],
         teamTransitions: teamTransQuery.data ?? [],
         roles,
      };
   });

   return result;
};
