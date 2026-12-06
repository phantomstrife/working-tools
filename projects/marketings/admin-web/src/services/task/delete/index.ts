'use server';

import { revalidatePath } from 'next/cache';

import { broadcastWorkflowEvent } from '@admin-web/adapters/realtime';
import { getServerClient } from '@admin-web/adapters/supabase/server';
import { getCurrentAccount } from '@admin-web/services/account/current';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

export const useServicesTaskDelete: Types.Service = async (request) => {
   const { id } = request;

   const result = await trycatchAsync(async () => {
      const caller = await getCurrentAccount();

      if (caller.error || (!caller.data.permissions.canManageTeamTasks && !caller.data.isSuperAdmin)) {
         throw new Error('services.account.access_denied');
      }

      const supabase = await getServerClient();
      const existing = await supabase
         .from('task')
         .select('id, team_id, assignee_id')
         .eq('id', id)
         .maybeSingle();

      if (existing.error || !existing.data) {
         throw new Error('services.task.not_found');
      }

      if (!caller.data.isSuperAdmin && !caller.data.teamIds.includes(existing.data.team_id)) {
         throw new Error('services.account.access_denied');
      }

      const deleted = await supabase.from('task').delete().eq('id', id).select('id').maybeSingle();

      if (deleted.error || !deleted.data) {
         throw new Error(deleted.error?.message || 'services.task.not_found');
      }

      revalidatePath('/leader/kanban');
      revalidatePath('/member/kanban');
      revalidatePath('/leader/calendar');
      revalidatePath('/member/calendar');
      revalidatePath('/leader/sticky-notes');

      await broadcastWorkflowEvent({
         teamId: existing.data.team_id,
         memberIds: [existing.data.assignee_id],
         event: 'task_sync',
         payload: {
            taskId: existing.data.id,
            teamId: existing.data.team_id,
            actorId: caller.data.account.id,
         },
      });

      return {
         id: deleted.data.id,
      };
   });

   return result;
};
