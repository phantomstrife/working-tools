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

   const canEnterLeaderArea =
      current.data.isSuperAdmin ||
      current.data.isLeader ||
      current.data.permissions.canViewTeamTasks ||
      current.data.permissions.canAccessStickyNotes ||
      current.data.permissions.canManageWorkflow;

   if (!canEnterLeaderArea) {
      redirect(getDefaultRouteForRole(current.data.role));
   }

   return <LayoutWorkspace currentAccount={current.data}>{children}</LayoutWorkspace>;
};
