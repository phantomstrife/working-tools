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

      const account = accountQuery.data;
      const role = account.role;
      const roleCode = account.role_code || role;

      const roleQuery = await supabase
         .from('workspace_role')
         .select('*')
         .eq('code', roleCode)
         .maybeSingle();

      const roleProfile = !roleQuery.error && roleQuery.data ? roleQuery.data : null;

      const isSuperAdmin = role === 'super_admin' || roleCode === 'super_admin';
      const isLeader = !isSuperAdmin && role === 'leader';
      const isMember = !isSuperAdmin && role === 'member';

      const permissions: AdminWeb.Auth.RolePermissions = isSuperAdmin
         ? {
              canViewTeamTasks: true,
              canManageTeamTasks: true,
              canAccessStickyNotes: true,
              canManageWorkflow: true,
           }
         : roleProfile
           ? {
                canViewTeamTasks: roleProfile.can_view_team_tasks || roleProfile.can_manage_team_tasks,
                canManageTeamTasks: roleProfile.can_manage_team_tasks,
                canAccessStickyNotes: roleProfile.can_access_sticky_notes,
                canManageWorkflow: roleProfile.can_manage_workflow,
             }
           : {
                canViewTeamTasks: isLeader,
                canManageTeamTasks: isLeader,
                canAccessStickyNotes: isLeader,
                canManageWorkflow: isLeader,
             };

      const teamIds = Array.from(new Set((assignmentsQuery.data ?? []).map((row) => row.team_id)));

      return {
         account,
         teamIds,
         role,
         roleCode,
         roleProfile,
         permissions,
         isSuperAdmin,
         isLeader,
         isMember,
      };
   });

   return result;
};

export const getCurrentAccount: Types.Service = useServicesAccountCurrent;
