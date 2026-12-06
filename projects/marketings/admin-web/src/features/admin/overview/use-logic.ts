import { useMemo } from 'react';
import { Columns3, Shield, SlidersHorizontal, Users, UsersRound } from 'lucide-react';
import { toast } from 'sonner';

import { useDeepState } from '@admin-web/hooks/deep-state';
import { useTranslate } from '@admin-web/locale';
import { ROUTE } from '@admin-web/routes/constants';
import { useServicesStorageEnsureBucket } from '@admin-web/services/storage/ensure-bucket';
import { useServicesStorageHealth } from '@admin-web/services/storage/health';

import type * as Types from './type';

export function useLogic(properties: Types.Properties) {
   const { stats, storageSummary } = properties;

   const { translate } = useTranslate({
      prefix: 'features.admin.overview',
   });

   const { translate: translateRoot } = useTranslate({
      prefix: '',
   });

   const [state, setState] = useDeepState<Types.State>({
      health: null,
      isCheckingHealth: false,
      isEnsuringBucket: false,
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
            key: 'roles',
            title: translate('cards.roles_title'),
            description: translate('cards.roles_desc', { count: stats.totalRoles }),
            href: ROUTE.ADMIN.ROLES,
            Icon: Shield,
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
      [stats.totalRoles, translate],
   );

   const maxFileSizeMb = Math.round(storageSummary.maxFileSizeBytes / (1024 * 1024));

   const storageTone: 'neutral' | 'success' | 'warning' | 'error' = state.health
      ? state.health.ok
         ? 'success'
         : state.health.bucketMissing
           ? 'warning'
           : 'error'
      : storageSummary.configured
        ? 'neutral'
        : 'warning';

   const storageStatusLabel = state.health
      ? state.health.ok
         ? translate('storage.status_connected')
         : state.health.bucketMissing
           ? translate('storage.status_bucket_missing')
           : translate('storage.status_error')
      : storageSummary.configured
        ? translate('storage.status_configured')
        : translate('storage.status_missing_env');

   const handleCheckStorageHealth = async () => {
      if (state.isCheckingHealth) {
         return;
      }

      setState({ isCheckingHealth: true });
      const checked = await useServicesStorageHealth();
      setState({ isCheckingHealth: false });

      if (checked.error) {
         const message = checked.message.startsWith('services.')
            ? translateRoot(checked.message)
            : checked.message;
         toast.error(message);
         return;
      }

      setState({ health: checked.data.health });

      if (checked.data.health.ok) {
         toast.success(translate('storage.toasts.connected'));
      } else {
         toast.error(checked.data.health.message || translate('storage.toasts.failed'));
      }
   };

   const handleEnsureSupabaseBucket = async () => {
      if (state.isEnsuringBucket) {
         return;
      }

      setState({ isEnsuringBucket: true });
      const ensured = await useServicesStorageEnsureBucket();
      setState({ isEnsuringBucket: false });

      if (ensured.error) {
         const message = ensured.message.startsWith('services.')
            ? translateRoot(ensured.message)
            : ensured.message;
         toast.error(message);
         return;
      }

      setState({ health: ensured.data.health });
      toast.success(
         ensured.data.created
            ? translate('storage.toasts.bucket_created', { bucket: ensured.data.bucket })
            : translate('storage.toasts.bucket_exists', { bucket: ensured.data.bucket }),
      );
   };

   return {
      state,
      param: {
         statCards,
         moduleCards,
         storageSummary,
         maxFileSizeMb,
         storageTone,
         storageStatusLabel,
      },
      func: {
         translate,
         handleCheckStorageHealth,
         handleEnsureSupabaseBucket,
      },
   };
}
