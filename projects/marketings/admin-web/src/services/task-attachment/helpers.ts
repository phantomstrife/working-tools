import { isExternalAttachmentKey } from '@admin-web/adapters/storage';
import { getServerClient } from '@admin-web/adapters/supabase/server';
import { getCurrentAccount } from '@admin-web/services/account/current';
import { trycatchSync } from '@admin-web/utilities/trycatch';

type ServerSupabaseClient = Awaited<ReturnType<typeof getServerClient>>;

export async function assertCanAccessTask(taskId: string) {
   const caller = await getCurrentAccount();

   if (caller.error) {
      throw new Error('services.account.unauthenticated');
   }

   const trimmedTaskId = taskId.trim();
   if (!trimmedTaskId) {
      throw new Error('services.task_attachment.task_not_found');
   }

   const supabase = await getServerClient();
   const taskQuery = await supabase
      .from('task')
      .select('id, team_id, assignee_id')
      .eq('id', trimmedTaskId)
      .maybeSingle();

   if (taskQuery.error) {
      throw new Error(taskQuery.error.message || 'Failed to verify task permissions.');
   }

   const task = taskQuery.data;
   if (!task) {
      throw new Error('services.task_attachment.task_not_found');
   }

   const canAccess =
      caller.data.isSuperAdmin ||
      (caller.data.permissions.canViewTeamTasks && caller.data.teamIds.includes(task.team_id)) ||
      task.assignee_id === caller.data.account.id;

   if (!canAccess) {
      throw new Error('services.task_attachment.access_denied');
   }

   return {
      caller: caller.data,
      supabase,
      task,
   };
}

export async function enrichTaskAttachments(
   supabase: ServerSupabaseClient,
   rows: AdminWeb.Database.TaskAttachment[],
): Promise<AdminWeb.Features.TaskAttachment.AttachmentItem[]> {
   if (rows.length === 0) {
      return [];
   }

   const uploaderIds = Array.from(new Set(rows.map((row) => row.uploaded_by)));
   const uploaderMap = new Map<string, AdminWeb.Features.TaskAttachment.UploaderLite>();

   if (uploaderIds.length > 0) {
      const accountsQuery = await supabase
         .from('account')
         .select('id, full_name, email')
         .in('id', uploaderIds);

      if (!accountsQuery.error && accountsQuery.data) {
         accountsQuery.data.forEach((account) => {
            uploaderMap.set(account.id, {
               id: account.id,
               full_name: account.full_name,
               email: account.email,
            });
         });
      }
   }

   return rows.map((row) => ({
      ...row,
      uploader: uploaderMap.get(row.uploaded_by) ?? null,
      isExternalLink: isExternalAttachmentKey(row.storage_key) && Boolean(row.external_url),
   }));
}

export function isValidExternalUrl(rawUrl: string): boolean {
   const trimmed = rawUrl.trim();
   if (!trimmed) {
      return false;
   }

   const parsed = trycatchSync(() => new URL(trimmed));
   if (parsed.error) {
      return false;
   }

   return parsed.data.protocol === 'https:' || parsed.data.protocol === 'http:';
}
