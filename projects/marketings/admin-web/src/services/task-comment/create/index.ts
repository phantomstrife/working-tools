'use server';

import { revalidatePath } from 'next/cache';

import { broadcastWorkflowEvent } from '@admin-web/adapters/realtime';
import { assertCanAccessTask } from '@admin-web/services/task-attachment/helpers';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

export const useServicesTaskCommentCreate: Types.Service = async (request) => {
   const result = await trycatchAsync(async () => {
      const { caller, supabase, task } = await assertCanAccessTask(request.taskId);

      const trimmedBody = request.body.trim();
      if (!trimmedBody) {
         throw new Error('services.task_comment.body_required');
      }

      const inserted = await supabase
         .from('task_comment')
         .insert({
            task_id: task.id,
            author_id: caller.account.id,
            body: trimmedBody,
            is_transition_note: Boolean(request.isTransitionNote),
         })
         .select('*')
         .single();

      if (inserted.error || !inserted.data) {
         throw new Error(inserted.error?.message || 'services.task_comment.save_failed');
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
            delta: 1,
            actorId: caller.account.id,
         },
      });

      const comment: AdminWeb.Features.Kanban.TaskCommentItem = {
         ...inserted.data,
         author: {
            id: caller.account.id,
            full_name: caller.account.full_name,
            email: caller.account.email,
            role: caller.account.role,
            role_code: caller.account.role_code,
         },
      };

      return { comment };
   });

   return result;
};
