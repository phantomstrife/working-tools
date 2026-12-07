import { useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
   CalendarDays,
   ClipboardList,
   Columns3,
   GitBranch,
   Kanban,
   LayoutDashboard,
   Shield,
   SlidersHorizontal,
   StickyNote,
   Users,
   UsersRound,
   Workflow,
} from 'lucide-react';

import { getLocalizedLabel } from '@admin-web/constants/marketing-workflow';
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
      const { permissions } = currentAccount;

      if (currentAccount.isMember && !permissions.canViewTeamTasks) {
         items.push(
            {
               key: 'member_home',
               href: ROUTE.MEMBER.HOME,
               Icon: LayoutDashboard,
               active: pathname === ROUTE.MEMBER.HOME,
            },
            {
               key: 'member_submissions',
               href: ROUTE.MEMBER.SUBMISSIONS,
               Icon: ClipboardList,
               active: pathname.startsWith(ROUTE.MEMBER.SUBMISSIONS),
            },
            {
               key: 'member_kanban',
               href: ROUTE.MEMBER.KANBAN,
               Icon: Kanban,
               active: pathname.startsWith(ROUTE.MEMBER.KANBAN),
            },
            {
               key: 'member_calendar',
               href: ROUTE.MEMBER.CALENDAR,
               Icon: CalendarDays,
               active: pathname.startsWith(ROUTE.MEMBER.CALENDAR),
            },
         );
      }

      if (
         currentAccount.isSuperAdmin ||
         currentAccount.isLeader ||
         permissions.canViewTeamTasks ||
         permissions.canAccessStickyNotes ||
         permissions.canManageWorkflow
      ) {
         if (currentAccount.isSuperAdmin || currentAccount.isLeader || permissions.canManageTeamTasks) {
            items.push({
               key: 'leader_submissions',
               href: ROUTE.LEADER.SUBMISSIONS,
               Icon: ClipboardList,
               active: pathname.startsWith(ROUTE.LEADER.SUBMISSIONS),
            });
         } else if (currentAccount.isMember) {
            items.push({
               key: 'member_submissions',
               href: ROUTE.MEMBER.SUBMISSIONS,
               Icon: ClipboardList,
               active: pathname.startsWith(ROUTE.MEMBER.SUBMISSIONS),
            });
         }

         if (permissions.canAccessStickyNotes) {
            items.push({
               key: 'leader_sticky_notes',
               href: ROUTE.LEADER.STICKY_NOTES,
               Icon: StickyNote,
               active: pathname.startsWith(ROUTE.LEADER.STICKY_NOTES),
            });
         }

         if (permissions.canViewTeamTasks || currentAccount.isSuperAdmin) {
            items.push(
               {
                  key: 'leader_kanban',
                  href: ROUTE.LEADER.KANBAN,
                  Icon: Kanban,
                  active: pathname.startsWith(ROUTE.LEADER.KANBAN),
               },
               {
                  key: 'leader_calendar',
                  href: ROUTE.LEADER.CALENDAR,
                  Icon: CalendarDays,
                  active: pathname.startsWith(ROUTE.LEADER.CALENDAR),
               },
            );
         }

         if (permissions.canManageWorkflow) {
            items.push({
               key: 'team_workflow',
               href: ROUTE.LEADER.WORKFLOW,
               Icon: Workflow,
               active: pathname === ROUTE.LEADER.WORKFLOW,
            });
         }
      }

      return items;
   }, [currentAccount, pathname]);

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
            key: 'admin_roles',
            href: ROUTE.ADMIN.ROLES,
            Icon: Shield,
            active: pathname.startsWith(ROUTE.ADMIN.ROLES),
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

   const roleLabel = useMemo(() => {
      if (currentAccount.roleProfile) {
         return getLocalizedLabel(currentAccount.roleProfile.label_i18n, locale);
      }
      return translateRoot(`common.roles.${currentAccount.role}`);
   }, [currentAccount.role, currentAccount.roleProfile, locale, translateRoot]);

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
         roleLabel,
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
