import { NotFound } from '@admin-web/components/not-found';
import { AdminRoleManager } from '@admin-web/features/admin/role-manager';
import { useServicesRoleList } from '@admin-web/services/role/list';

export const PageAdminRoles: AdminWeb.Router.Page = async () => {
   const serviceRoleList = await useServicesRoleList();

   if (serviceRoleList.error) {
      return <NotFound message={serviceRoleList.message} />;
   }

   return <AdminRoleManager roles={serviceRoleList.data.roles} />;
};
