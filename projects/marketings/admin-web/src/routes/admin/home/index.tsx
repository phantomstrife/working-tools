import { NotFound } from '@admin-web/components/not-found';
import { AdminOverview } from '@admin-web/features/admin/overview';
import { useServicesAdminOverview } from '@admin-web/services/admin/overview';

export const PageAdminHome: AdminWeb.Router.Page = async () => {
   const serviceAdminOverview = await useServicesAdminOverview();

   if (serviceAdminOverview.error) {
      return <NotFound message={serviceAdminOverview.message} />;
   }

   return (
      <AdminOverview
         stats={serviceAdminOverview.data.stats}
         storageSummary={serviceAdminOverview.data.storageSummary}
      />
   );
};
