import { NotFound } from '@admin-web/components/not-found';
import { AdminMasterOptionsManager } from '@admin-web/features/admin/master-options-manager';
import { ROUTE } from '@admin-web/routes/constants';
import { useServicesMasterOptionList } from '@admin-web/services/master-option/list';

export const PageAdminMasterOptions: AdminWeb.Router.Page = async () => {
   const serviceMasterOptionList = await useServicesMasterOptionList();

   if (serviceMasterOptionList.error) {
      return (
         <NotFound
            backHref={ROUTE.ADMIN.HOME}
            message={serviceMasterOptionList.message}
         />
      );
   }

   return <AdminMasterOptionsManager options={serviceMasterOptionList.data.options} />;
};
