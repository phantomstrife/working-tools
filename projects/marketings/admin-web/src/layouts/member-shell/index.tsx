import { redirect } from 'next/navigation';

import { LayoutWorkspace } from '@admin-web/layouts/workspace';
import { ROUTE } from '@admin-web/routes/constants';
import { getCurrentAccount } from '@admin-web/services/account/current';

export const LayoutMemberShell: AdminWeb.Router.Layout = async (properties) => {
   const { children } = properties;
   const current = await getCurrentAccount();

   if (current.error) {
      redirect(ROUTE.AUTHORIZE.LOGIN);
   }

   return <LayoutWorkspace currentAccount={current.data}>{children}</LayoutWorkspace>;
};
