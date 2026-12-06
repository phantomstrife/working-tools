'use server';

import { assertCanAccessTask } from '@admin-web/services/task-attachment/helpers';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

export const useServicesTaskCommentList: Types.Service = async (request) => {
   const result = await trycatchAsync(async () => {
      const { supabase, task } = await assertCanAccessTask(request.taskId);

      const commentsQuery = await supabase
         .from('task_comment')
         .select('*')
         .eq('task_id', task.id)
         .order('created_at', { ascending: true });

      if (commentsQuery.error) {
         throw new Error(commentsQuery.error.message || 'services.task_comment.load_failed');
      }

      const rows = commentsQuery.data ?? [];
      const authorIds = Array.from(new Set(rows.map((row) => row.author_id)));
      const authorMap = new Map<string, AdminWeb.Features.Submission.MemberLite>();

      if (authorIds.length > 0) {
         const accountsQuery = await supabase
            .from('account')
            .select('id, full_name, email, role, role_code')
            .in('id', authorIds);

         if (!accountsQuery.error && accountsQuery.data) {
            accountsQuery.data.forEach((account) => {
               authorMap.set(account.id, account);
            });
         }
      }

      const comments: AdminWeb.Features.Kanban.TaskCommentItem[] = rows.map((row) => ({
         ...row,
         author: authorMap.get(row.author_id) ?? null,
      }));

      return { comments };
   });

   return result;
};
