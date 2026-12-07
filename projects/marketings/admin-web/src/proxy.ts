import { NextResponse } from 'next/server';

import { getDefaultRouteForRole, IS_ROUTE, ROUTE } from '@admin-web/routes/constants';
import { useServicesAccountCurrent } from '@admin-web/services/account/current';

export const config = {
   matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
};

export async function proxy(request: AdminWeb.Router.Proxy_Request) {
   const currentPath = request.nextUrl.pathname;

   if (
      currentPath.startsWith('/_next') ||
      currentPath.startsWith('/api') ||
      currentPath.startsWith('/assets') ||
      currentPath.startsWith('/favicon') ||
      currentPath.match(/\.(.*)$/) ||
      IS_ROUTE.PUBLIC(currentPath)
   ) {
      return NextResponse.next();
   }

   const response = NextResponse.next();
   const serviceAccountCurrent = await useServicesAccountCurrent({ proxyResponse: response });
   let redirectUrl: string | null = null;

   if (serviceAccountCurrent.error) {
      if (!IS_ROUTE.AUTHORIZE(currentPath)) {
         redirectUrl = ROUTE.AUTHORIZE.LOGIN;
      }
   } else {
      const { role, permissions } = serviceAccountCurrent.data;
      const canEnterLeaderArea =
         role === 'super_admin' ||
         role === 'leader' ||
         permissions.canViewTeamTasks ||
         permissions.canAccessStickyNotes ||
         permissions.canManageWorkflow;
      const defaultRoute =
         role === 'super_admin'
            ? ROUTE.ADMIN.HOME
            : canEnterLeaderArea
              ? ROUTE.LEADER.KANBAN
              : getDefaultRouteForRole(role);

      if (currentPath === ROUTE.HOME || IS_ROUTE.AUTHORIZE(currentPath)) {
         redirectUrl = defaultRoute;
      } else if (IS_ROUTE.ADMIN(currentPath) && role !== 'super_admin') {
         redirectUrl = defaultRoute;
      } else if (IS_ROUTE.LEADER(currentPath) && !canEnterLeaderArea) {
         redirectUrl = defaultRoute;
      } else if (
         !IS_ROUTE.ADMIN(currentPath) &&
         !IS_ROUTE.LEADER(currentPath) &&
         !IS_ROUTE.MEMBER(currentPath)
      ) {
         redirectUrl = defaultRoute;
      }
   }

   if (redirectUrl) {
      const url = request.nextUrl.clone();
      url.pathname = redirectUrl;

      const redirect = NextResponse.redirect(url);
      response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie.name, cookie.value));

      return redirect;
   }

   return response;
}

export default proxy;
