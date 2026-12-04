import { redirect } from 'next/navigation';

import { LayoutWorkspace } from '@admin-web/layouts/workspace';
import { getDefaultRouteForRole, ROUTE } from '@admin-web/routes/constants';
import { getCurrentAccount } from '@admin-web/services/account/current';

export const LayoutLeaderShell: AdminWeb.Router.Layout = async (properties) => {
   const { children } = properties;
   const current = await getCurrentAccount();

   if (current.error) {
      redirect(ROUTE.AUTHORIZE.LOGIN);
   }

   if (current.data.role !== 'leader' && current.data.role !== 'super_admin') {
      redirect(getDefaultRouteForRole(current.data.role));
   }

   return <LayoutWorkspace currentAccount={current.data}>{children}</LayoutWorkspace>;
};
