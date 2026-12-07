'use server';

import { revalidatePath } from 'next/cache';

import { broadcastWorkflowEvent } from '@admin-web/adapters/realtime';
import { getServerClient } from '@admin-web/adapters/supabase/server';
import { getCurrentAccount } from '@admin-web/services/account/current';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

export const useServicesKanbanTransitionDelete: Types.Service = async (request) => {
   const { id } = request;

   const result = await trycatchAsync(async () => {
      const caller = await getCurrentAccount();

      if (caller.error) {
         throw new Error('services.account.unauthenticated');
      }

      const supabase = await getServerClient();
      const target = await supabase.from('kanban_transition').select('id, team_id').eq('id', id).maybeSingle();

      if (target.error || !target.data) {
         throw new Error(target.error?.message || 'Rule not found.');
      }

      const teamId = target.data.team_id;
      if (teamId === null) {
         if (!caller.data.isSuperAdmin) {
            throw new Error('services.account.access_denied');
         }
      } else {
         const canManageTeam =
            caller.data.isSuperAdmin ||
            (caller.data.permissions.canManageWorkflow && caller.data.teamIds.includes(teamId));
         if (!canManageTeam) {
            throw new Error('services.account.access_denied');
         }
      }

      const deleted = await supabase.from('kanban_transition').delete().eq('id', id);
      if (deleted.error) {
         throw new Error(deleted.error.message);
      }

      revalidatePath('/admin');
      revalidatePath('/admin/kanban');
      revalidatePath('/leader/workflow');
      revalidatePath('/leader/kanban');
      revalidatePath('/member/kanban');
      if (teamId) {
         revalidatePath(`/admin/teams/${teamId}/workflow`);
         await broadcastWorkflowEvent({
            teamId,
            event: 'workflow_sync',
            payload: {
               teamId,
               actorId: caller.data.account.id,
            },
         });
      }

      return {
         id,
      };
   });

   return result;
};
