import { NotFound } from '@admin-web/components/not-found';
import { TeamWorkflowConfigurator } from '@admin-web/features/workflow/team-configurator';
import { ROUTE } from '@admin-web/routes/constants';
import { useServicesTeamWorkflowRead } from '@admin-web/services/team-workflow/read';

export const PageLeaderWorkflow: AdminWeb.Router.Page = async (properties) => {
   const resolvedSearch = properties.searchParams ? await properties.searchParams : {};
   const rawTeamId = resolvedSearch.teamId;
   const teamId = typeof rawTeamId === 'string' && rawTeamId.trim() ? rawTeamId.trim() : undefined;

   const serviceTeamWorkflowRead = await useServicesTeamWorkflowRead({ teamId });

   if (serviceTeamWorkflowRead.error) {
      return (
         <NotFound
            backHref={ROUTE.LEADER.WORKFLOW}
            message={serviceTeamWorkflowRead.message}
         />
      );
   }

   const { teams, selectedTeam, globalColumns, teamColumns, globalTransitions, teamTransitions, roles } =
      serviceTeamWorkflowRead.data;

   return (
      <TeamWorkflowConfigurator
         mode="leader"
         teams={teams}
         selectedTeam={selectedTeam}
         globalColumns={globalColumns}
         teamColumns={teamColumns}
         globalTransitions={globalTransitions}
         teamTransitions={teamTransitions}
         roles={roles}
      />
   );
};
