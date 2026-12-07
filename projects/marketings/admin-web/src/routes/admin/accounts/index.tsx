import { NotFound } from '@admin-web/components/not-found';
import { AdminAccountManager } from '@admin-web/features/admin/account-manager';
import { ROUTE } from '@admin-web/routes/constants';
import { useServicesAccountList } from '@admin-web/services/account/list';

export const PageAdminAccounts: AdminWeb.Router.Page = async () => {
   const serviceAccountList = await useServicesAccountList();

   if (serviceAccountList.error) {
      return (
         <NotFound
            backHref={ROUTE.ADMIN.HOME}
            message={serviceAccountList.message}
         />
      );
   }

   return (
      <AdminAccountManager
         accounts={serviceAccountList.data.accounts}
         teams={serviceAccountList.data.teams}
         roles={serviceAccountList.data.roles}
         currentAdminId={serviceAccountList.data.currentAdminId}
      />
   );
};
