import { useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Building2, Gamepad2, LayoutDashboard, ShieldCheck } from 'lucide-react';

import { useTranslate } from '@admin-web/locale';
import { ROUTE } from '@admin-web/routes/constants';
import { useServicesAccountLogout } from '@admin-web/services/account/logout';
import { useServicesAccountRead } from '@admin-web/services/account/read';
import { useStoreAdminWorkspace } from '@admin-web/stores/admin-workspace';

import { getAccountInitials } from './constants';

import type * as Types from './type';

export function useLogic(userMenuRef: React.RefObject<HTMLDivElement | null>) {
   const router = useRouter();
   const pathname = usePathname();

   const [isSidebarOpen, setIsSidebarOpen] = useState(false);
   const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
   const [isLoggingOut, setIsLoggingOut] = useState(false);
   const [account, setAccount] = useState<Types.Account | null>(null);

   const workspaceCompanyId = useStoreAdminWorkspace((s) => s.company?.id ?? null);

   const { translate } = useTranslate({
      prefix: 'layouts.admin',
   });

   useEffect(() => {
      let active = true;

      void (async () => {
         const serviceAccount = await useServicesAccountRead();

         if (!active || serviceAccount.error) {
            return;
         }

         setAccount(serviceAccount.data);
      })();

      return () => {
         active = false;
      };
   }, []);

   useEffect(() => {
      if (!isUserMenuOpen) {
         return;
      }

      const handlePointerDown = (event: MouseEvent) => {
         if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
            setIsUserMenuOpen(false);
         }
      };

      const handleKeyDown = (event: KeyboardEvent) => {
         if (event.key === 'Escape') {
            setIsUserMenuOpen(false);
         }
      };

      document.addEventListener('mousedown', handlePointerDown);
      document.addEventListener('keydown', handleKeyDown);

      return () => {
         document.removeEventListener('mousedown', handlePointerDown);
         document.removeEventListener('keydown', handleKeyDown);
      };
   }, [isUserMenuOpen, userMenuRef]);

   const dashboardHref = useMemo(() => {
      if (account?.role === 'SUPER_ADMIN') {
         return workspaceCompanyId ? ROUTE.ADMIN.HOME(workspaceCompanyId) : ROUTE.SUPER_ADMIN.HOME;
      }
      if (account?.company_id) {
         return ROUTE.ADMIN.HOME(account.company_id);
      }
      return workspaceCompanyId ? ROUTE.ADMIN.HOME(workspaceCompanyId) : '#';
   }, [account, workspaceCompanyId]);

   const navItems = useMemo<Types.NavItem[]>(() => {
      const role = account?.role;
      const isFieldStaffOnly = role === 'FIELD_STAFF';

      if (isFieldStaffOnly) {
         return [
            {
               key: 'operator',
               labelKey: 'navigation.items.operator',
               href: ROUTE.OPERATOR.HOME,
               icon: Gamepad2,
               active: pathname.startsWith(ROUTE.OPERATOR.HOME),
            },
         ];
      }

      const items: Types.NavItem[] = [
         {
            key: 'dashboard',
            labelKey: 'navigation.items.dashboard',
            href: dashboardHref,
            icon: LayoutDashboard,
            active:
               pathname.startsWith('/admin/') ||
               (pathname === ROUTE.SUPER_ADMIN.HOME && role !== 'SUPER_ADMIN'),
         },
      ];

      if (role === 'SUPER_ADMIN') {
         items.push({
            key: 'companies',
            labelKey: 'navigation.items.company',
            href: ROUTE.SUPER_ADMIN.HOME,
            icon: Building2,
            active: pathname === ROUTE.SUPER_ADMIN.HOME,
         });
      }

      items.push(
         {
            key: 'guard',
            labelKey: 'navigation.items.guard',
            href: ROUTE.GUARD.HOME,
            icon: ShieldCheck,
            active: pathname.startsWith(ROUTE.GUARD.HOME),
         },
         {
            key: 'operator',
            labelKey: 'navigation.items.operator',
            href: ROUTE.OPERATOR.HOME,
            icon: Gamepad2,
            active: pathname.startsWith(ROUTE.OPERATOR.HOME),
         },
      );

      return items;
   }, [account?.role, dashboardHref, pathname]);

   const initials = useMemo(
      () => getAccountInitials(account?.full_name, account?.email),
      [account?.email, account?.full_name],
   );

   const handleToggleUserMenu = () => {
      setIsUserMenuOpen((prev) => !prev);
   };

   const handleLogout = async () => {
      if (isLoggingOut) {
         return;
      }

      setIsLoggingOut(true);
      await useServicesAccountLogout();
      router.replace(ROUTE.AUTHORIZE.LOGIN);
      router.refresh();
   };

   return {
      param: {
         isSidebarOpen,
         isUserMenuOpen,
         isLoggingOut,
         account,
         initials,
         dashboardHref,
         navItems,
      },
      func: {
         translate,
         setIsSidebarOpen,
         setIsUserMenuOpen,
         handleToggleUserMenu,
         handleLogout,
      },
   };
}
