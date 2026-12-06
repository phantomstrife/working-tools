import { NotFound } from '@admin-web/components/not-found';
import { AdminTeamManager } from '@admin-web/features/admin/team-manager';
import { ROUTE } from '@admin-web/routes/constants';
import { useServicesTeamList } from '@admin-web/services/team/list';

export const PageAdminTeams: AdminWeb.Router.Page = async () => {
   const serviceTeamList = await useServicesTeamList();

   if (serviceTeamList.error) {
      return (
         <NotFound
            backHref={ROUTE.ADMIN.HOME}
            message={serviceTeamList.message}
         />
      );
   }

   return (
      <AdminTeamManager
         teams={serviceTeamList.data.teams}
         accounts={serviceTeamList.data.accounts}
      />
   );
};
