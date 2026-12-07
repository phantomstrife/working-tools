import { NotFound } from '@admin-web/components/not-found';
import { AdminKanbanManager } from '@admin-web/features/admin/kanban-manager';
import { ROUTE } from '@admin-web/routes/constants';
import { useServicesKanbanGlobalRead } from '@admin-web/services/kanban/global-read';

export const PageAdminKanban: AdminWeb.Router.Page = async () => {
   const serviceKanbanGlobalRead = await useServicesKanbanGlobalRead();

   if (serviceKanbanGlobalRead.error) {
      return (
         <NotFound
            backHref={ROUTE.ADMIN.HOME}
            message={serviceKanbanGlobalRead.message}
         />
      );
   }

   return (
      <AdminKanbanManager
         columns={serviceKanbanGlobalRead.data.columns}
         transitions={serviceKanbanGlobalRead.data.transitions}
         roles={serviceKanbanGlobalRead.data.roles}
      />
   );
};
