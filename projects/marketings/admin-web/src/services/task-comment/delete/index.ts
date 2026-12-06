'use server';

import { revalidatePath } from 'next/cache';

import { broadcastWorkflowEvent } from '@admin-web/adapters/realtime';
import { getServerClient } from '@admin-web/adapters/supabase/server';
import { getCurrentAccount } from '@admin-web/services/account/current';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

export const useServicesTaskCommentDelete: Types.Service = async (request) => {
   const result = await trycatchAsync(async () => {
      const caller = await getCurrentAccount();

      if (caller.error) {
         throw new Error('services.account.unauthenticated');
      }

      const supabase = await getServerClient();
      const commentQuery = await supabase
         .from('task_comment')
         .select('id, task_id, author_id')
         .eq('id', request.commentId)
         .maybeSingle();

      if (commentQuery.error || !commentQuery.data) {
         throw new Error('services.task_comment.not_found');
      }

      const existingComment = commentQuery.data;
      const taskQuery = await supabase
         .from('task')
         .select('id, team_id, assignee_id')
         .eq('id', existingComment.task_id)
         .maybeSingle();

      if (taskQuery.error || !taskQuery.data) {
         throw new Error('services.task.not_found');
      }

      const task = taskQuery.data;
      const canDelete =
         caller.data.isSuperAdmin ||
         existingComment.author_id === caller.data.account.id ||
         (caller.data.permissions.canManageTeamTasks && caller.data.teamIds.includes(task.team_id));

      if (!canDelete) {
         throw new Error('services.account.access_denied');
      }

      const deleted = await supabase
         .from('task_comment')
         .delete()
         .eq('id', existingComment.id)
         .select('id')
         .maybeSingle();

      if (deleted.error || !deleted.data) {
         throw new Error(deleted.error?.message || 'services.task_comment.delete_failed');
      }

      revalidatePath('/leader/kanban');
      revalidatePath('/member/kanban');

      await broadcastWorkflowEvent({
         teamId: task.team_id,
         memberIds: [task.assignee_id],
         event: 'task_comment_changed',
         payload: {
            taskId: task.id,
            teamId: task.team_id,
            delta: -1,
            actorId: caller.data.account.id,
         },
      });

      return {
         id: deleted.data.id,
      };
   });

   return result;
};
