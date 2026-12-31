import { EventGameOverview } from '@admin-web/features/event/overview';
import { NotFound } from '@admin-web/components/not-found';

import { useLogic } from './use-logic';
import { useStyle } from './use-style';

import type * as Types from './type';

export const PageAdminHome: AdminWeb.Router.Page<Types.Params> = async ({ params }) => {
   const { companyId } = await params;

   const { param } = await useLogic(companyId);
   const { root } = useStyle;

   if (param.serviceCompanyRead.error) {
      return <NotFound error={param.serviceCompanyRead.message} />;
   }

   const events = !param.serviceEventGetGames.error ? param.serviceEventGetGames.data.event : [];

   return (
      <div className={root.wrapper}>
         <EventGameOverview
            company={param.serviceCompanyRead.data.company}
            companies={param.companies}
            events={events}
            role={param.role}
            isSuperAdmin={param.isSuperAdmin}
         />
      </div>
   );
};
