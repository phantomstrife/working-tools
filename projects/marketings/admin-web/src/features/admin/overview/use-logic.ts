import { useMemo } from 'react';
import { Columns3, SlidersHorizontal, Users, UsersRound } from 'lucide-react';

import { useTranslate } from '@admin-web/locale';
import { ROUTE } from '@admin-web/routes/constants';

import type * as Types from './type';

export function useLogic(properties: Types.Properties) {
   const { stats } = properties;

   const { translate } = useTranslate({
      prefix: 'features.admin.overview',
   });

   const statCards = useMemo<Types.StatCard[]>(
      () => [
         {
            key: 'accounts',
            label: translate('stats.accounts'),
            value: stats.totalAccounts,
            subtext: translate('stats.accounts_sub', { active: stats.activeAccounts }),
            Icon: Users,
         },
         {
            key: 'teams',
            label: translate('stats.teams'),
            value: stats.totalTeams,
            subtext: translate('stats.teams_sub', { active: stats.activeTeams }),
            Icon: UsersRound,
         },
         {
            key: 'options',
            label: translate('stats.options'),
            value: stats.totalMasterOptions,
            subtext: translate('stats.options_sub'),
            Icon: SlidersHorizontal,
         },
         {
            key: 'kanban',
            label: translate('stats.kanban'),
            value: stats.totalKanbanColumns,
            subtext: translate('stats.kanban_sub', {
               columns: stats.totalKanbanColumns,
               rules: stats.totalGlobalTransitions,
            }),
            Icon: Columns3,
         },
      ],
      [stats, translate],
   );

   const moduleCards = useMemo<Types.ModuleCard[]>(
      () => [
         {
            key: 'accounts',
            title: translate('cards.accounts_title'),
            description: translate('cards.accounts_desc'),
            href: ROUTE.ADMIN.ACCOUNTS,
            Icon: Users,
         },
         {
            key: 'teams',
            title: translate('cards.teams_title'),
            description: translate('cards.teams_desc'),
            href: ROUTE.ADMIN.TEAMS,
            Icon: UsersRound,
         },
         {
            key: 'options',
            title: translate('cards.options_title'),
            description: translate('cards.options_desc'),
            href: ROUTE.ADMIN.MASTER_OPTIONS,
            Icon: SlidersHorizontal,
         },
         {
            key: 'kanban',
            title: translate('cards.kanban_title'),
            description: translate('cards.kanban_desc'),
            href: ROUTE.ADMIN.KANBAN,
            Icon: Columns3,
         },
      ],
      [translate],
   );

   return {
      param: {
         statCards,
         moduleCards,
      },
      func: {
         translate,
      },
   };
}
