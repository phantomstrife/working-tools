import { useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
   Columns3,
   GitBranch,
   LayoutDashboard,
   SlidersHorizontal,
   Users,
   UsersRound,
   Workflow,
} from 'lucide-react';

import { useTranslate } from '@admin-web/locale';
import { ROUTE } from '@admin-web/routes/constants';
import { useServicesAccountLogout } from '@admin-web/services/account/logout';

import type * as Types from './type';

export function useLogic(
   currentAccount: Types.CurrentAccount,
   userMenuRef: React.RefObject<HTMLDivElement | null>,
) {
   const router = useRouter();
   const pathname = usePathname();

   const [isSidebarOpen, setIsSidebarOpen] = useState(false);
   const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
   const [isLoggingOut, setIsLoggingOut] = useState(false);

   const { translate, locale, setLocale } = useTranslate({
      prefix: 'layouts.workspace',
   });

   const { translate: translateRoot } = useTranslate({
      prefix: '',
   });

   const handleCloseSidebar = () => {
      setIsSidebarOpen(false);
   };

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

   const workspaceItems = useMemo<Types.NavItem[]>(() => {
      const items: Types.NavItem[] = [];

      if (currentAccount.isMember) {
         items.push({
            key: 'member_home',
            href: ROUTE.MEMBER.HOME,
            Icon: LayoutDashboard,
            active: pathname === ROUTE.MEMBER.HOME || pathname.startsWith(`${ROUTE.MEMBER.HOME}/`),
         });
      }

      if (currentAccount.isLeader || currentAccount.isSuperAdmin) {
         items.push({
            key: 'team_workflow',
            href: ROUTE.LEADER.WORKFLOW,
            Icon: Workflow,
            active: pathname === ROUTE.LEADER.WORKFLOW,
         });
      }

      return items;
   }, [currentAccount.isLeader, currentAccount.isMember, currentAccount.isSuperAdmin, pathname]);

   const adminItems = useMemo<Types.NavItem[]>(() => {
      if (!currentAccount.isSuperAdmin) {
         return [];
      }

      return [
         {
            key: 'admin_overview',
            href: ROUTE.ADMIN.HOME,
            Icon: LayoutDashboard,
            active: pathname === ROUTE.ADMIN.HOME,
         },
         {
            key: 'admin_accounts',
            href: ROUTE.ADMIN.ACCOUNTS,
            Icon: Users,
            active: pathname.startsWith(ROUTE.ADMIN.ACCOUNTS),
         },
         {
            key: 'admin_teams',
            href: ROUTE.ADMIN.TEAMS,
            Icon: UsersRound,
            active: pathname.startsWith(ROUTE.ADMIN.TEAMS),
         },
         {
            key: 'admin_master_options',
            href: ROUTE.ADMIN.MASTER_OPTIONS,
            Icon: SlidersHorizontal,
            active: pathname.startsWith(ROUTE.ADMIN.MASTER_OPTIONS),
         },
         {
            key: 'admin_kanban',
            href: ROUTE.ADMIN.KANBAN,
            Icon: Columns3,
            active: pathname.startsWith(ROUTE.ADMIN.KANBAN),
         },
      ];
   }, [currentAccount.isSuperAdmin, pathname]);

   const initials = useMemo(() => {
      const parts = currentAccount.account.full_name.trim().split(/\s+/).filter(Boolean);
      if (parts.length === 0) {
         return 'U';
      }
      if (parts.length === 1) {
         return parts[0].slice(0, 2).toUpperCase();
      }
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
   }, [currentAccount.account.full_name]);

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
         locale,
         initials,
         workspaceItems,
         adminItems,
         HeaderIcon: GitBranch,
      },
      func: {
         translate,
         translateRoot,
         setLocale,
         setIsSidebarOpen,
         handleCloseSidebar,
         handleToggleUserMenu,
         handleLogout,
      },
   };
}
