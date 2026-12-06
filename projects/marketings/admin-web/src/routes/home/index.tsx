import { redirect } from 'next/navigation';

import { getDefaultRouteForRole, ROUTE } from '@admin-web/routes/constants';
import { getCurrentAccount } from '@admin-web/services/account/current';

export const PageHome: AdminWeb.Router.Page = async () => {
   const current = await getCurrentAccount();

   if (current.error) {
      redirect(ROUTE.AUTHORIZE.LOGIN);
   }

   redirect(getDefaultRouteForRole(current.data.role));
};
