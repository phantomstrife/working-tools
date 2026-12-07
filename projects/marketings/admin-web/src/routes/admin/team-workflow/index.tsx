import { NotFound } from '@admin-web/components/not-found';
import { AdminSubNav } from '@admin-web/features/admin/sub-nav';
import { TeamWorkflowConfigurator } from '@admin-web/features/workflow/team-configurator';
import { ROUTE } from '@admin-web/routes/constants';
import { useServicesTeamWorkflowRead } from '@admin-web/services/team-workflow/read';

import { useStyle } from './use-style';

import type * as Types from './type';

export const PageAdminTeamWorkflow: AdminWeb.Router.Page<Types.Params> = async (properties) => {
   const { teamId } = await properties.params;
   const { root } = useStyle;
   const serviceTeamWorkflowRead = await useServicesTeamWorkflowRead({ teamId });

   if (serviceTeamWorkflowRead.error) {
      return (
         <div className={root.wrapper}>
            <AdminSubNav />
            <NotFound
               backHref={ROUTE.ADMIN.TEAMS}
               message={serviceTeamWorkflowRead.message}
            />
         </div>
      );
   }

   const { teams, selectedTeam, globalColumns, teamColumns, globalTransitions, teamTransitions, roles } =
      serviceTeamWorkflowRead.data;

   return (
      <div className={root.wrapper}>
         <AdminSubNav />
         <TeamWorkflowConfigurator
            mode="admin"
            teams={teams}
            selectedTeam={selectedTeam}
            globalColumns={globalColumns}
            teamColumns={teamColumns}
            globalTransitions={globalTransitions}
            teamTransitions={teamTransitions}
            roles={roles}
         />
      </div>
   );
};
