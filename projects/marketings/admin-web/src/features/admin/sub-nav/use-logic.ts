import { useMemo } from 'react';
import { usePathname } from 'next/navigation';
import { Columns3, LayoutDashboard, Shield, SlidersHorizontal, Users, UsersRound } from 'lucide-react';

import { useTranslate } from '@admin-web/locale';
import { ROUTE } from '@admin-web/routes/constants';

import type * as Types from './type';

export function useLogic() {
   const pathname = usePathname();

   const { translate } = useTranslate({
      prefix: 'features.admin.sub_nav',
   });

   const tabs = useMemo<Types.TabItem[]>(
      () => [
         {
            key: 'overview',
            href: ROUTE.ADMIN.HOME,
            Icon: LayoutDashboard,
            active: pathname === ROUTE.ADMIN.HOME,
         },
         {
            key: 'accounts',
            href: ROUTE.ADMIN.ACCOUNTS,
            Icon: Users,
            active: pathname.startsWith(ROUTE.ADMIN.ACCOUNTS),
         },
         {
            key: 'roles',
            href: ROUTE.ADMIN.ROLES,
            Icon: Shield,
            active: pathname.startsWith(ROUTE.ADMIN.ROLES),
         },
         {
            key: 'teams',
            href: ROUTE.ADMIN.TEAMS,
            Icon: UsersRound,
            active: pathname.startsWith(ROUTE.ADMIN.TEAMS),
         },
         {
            key: 'master_options',
            href: ROUTE.ADMIN.MASTER_OPTIONS,
            Icon: SlidersHorizontal,
            active: pathname.startsWith(ROUTE.ADMIN.MASTER_OPTIONS),
         },
         {
            key: 'kanban',
            href: ROUTE.ADMIN.KANBAN,
            Icon: Columns3,
            active: pathname.startsWith(ROUTE.ADMIN.KANBAN),
         },
      ],
      [pathname],
   );

   return {
      param: {
         tabs,
      },
      func: {
         translate,
      },
   };
}
