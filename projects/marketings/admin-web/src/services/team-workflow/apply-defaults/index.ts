'use server';

import { revalidatePath } from 'next/cache';

import { broadcastWorkflowEvent } from '@admin-web/adapters/realtime';
import { getServerClient } from '@admin-web/adapters/supabase/server';
import { getCurrentAccount } from '@admin-web/services/account/current';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

export const useServicesTeamWorkflowApplyDefaults: Types.Service = async (request) => {
   const { teamId } = request;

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

      const supabase = await getServerClient();

      const globalColumns = await supabase
         .from('kanban_column')
         .select('id, default_order_index')
         .eq('is_active', true)
         .order('default_order_index', { ascending: true })
         .order('created_at', { ascending: true });

      if (globalColumns.error) {
         throw new Error(globalColumns.error.message);
      }

      const rows = (globalColumns.data ?? []).map((col, idx) => ({
         team_id: teamId,
         column_id: col.id,
         order_index: idx,
         is_initial: idx === 0,
         is_active: true,
      }));

      if (rows.length > 0) {
         const upserted = await supabase
            .from('team_kanban_column')
            .upsert(rows, { onConflict: 'team_id,column_id' });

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
         count: rows.length,
      };
   });

   return result;
};
