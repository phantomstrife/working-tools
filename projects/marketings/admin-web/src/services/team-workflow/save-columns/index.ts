'use server';

import { revalidatePath } from 'next/cache';

import { broadcastWorkflowEvent } from '@admin-web/adapters/realtime';
import { getServerClient } from '@admin-web/adapters/supabase/server';
import { getCurrentAccount } from '@admin-web/services/account/current';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

export const useServicesTeamWorkflowSaveColumns: Types.Service = async (request) => {
   const { teamId, activeColumns } = request;

   const result = await trycatchAsync(async () => {
      const caller = await getCurrentAccount();

      if (caller.error) {
         throw new Error('services.account.unauthenticated');
      }

      const canManageTeam =
         caller.data.isSuperAdmin ||
         (caller.data.permissions.canManageWorkflow && caller.data.teamIds.includes(teamId));

      if (!canManageTeam) {
         throw new Error('services.account.access_denied');
      }

      if (activeColumns.length > 0) {
         const initialCount = activeColumns.filter((col) => col.isInitial).length;
         if (initialCount !== 1) {
            throw new Error('services.kanban.initial_column_required');
         }
      }

      const supabase = await getServerClient();

      const existing = await supabase.from('team_kanban_column').select('column_id').eq('team_id', teamId);
      if (existing.error) {
         throw new Error(existing.error.message);
      }

      const activeSet = new Set(activeColumns.map((col) => col.columnId));
      const toDisableIds = (existing.data ?? [])
         .map((row) => row.column_id)
         .filter((colId) => !activeSet.has(colId));

      if (toDisableIds.length > 0) {
         const disabled = await supabase
            .from('team_kanban_column')
            .update({
               is_active: false,
               is_initial: false,
            })
            .eq('team_id', teamId)
            .in('column_id', toDisableIds);

         if (disabled.error) {
            throw new Error(disabled.error.message);
         }
      }

      if (activeColumns.length > 0) {
         const upserted = await supabase.from('team_kanban_column').upsert(
            activeColumns.map((entry, idx) => ({
               team_id: teamId,
               column_id: entry.columnId,
               order_index: idx,
               is_initial: entry.isInitial,
               is_active: true,
            })),
            { onConflict: 'team_id,column_id' },
         );

         if (upserted.error) {
            throw new Error(upserted.error.message);
         }
      }

      revalidatePath('/admin/teams');
      revalidatePath(`/admin/teams/${teamId}/workflow`);
      revalidatePath('/leader/workflow');
      revalidatePath('/leader/kanban');
      revalidatePath('/member/kanban');

      await broadcastWorkflowEvent({
         teamId,
         event: 'workflow_sync',
         payload: {
            teamId,
            actorId: caller.data.account.id,
         },
      });

      return {
         count: activeColumns.length,
      };
   });

   return result;
};
