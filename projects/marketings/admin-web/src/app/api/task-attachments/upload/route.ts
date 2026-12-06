import { broadcastWorkflowEvent } from '@admin-web/adapters/realtime';
import {
   buildTaskAttachmentStorageKey,
   getStorageService,
   STORAGE_LIMITS,
   validateAttachmentMeta,
} from '@admin-web/adapters/storage';
import { assertCanAccessTask, enrichTaskAttachments } from '@admin-web/services/task-attachment/helpers';
import { corsJson, corsPreflight, resolveErrorStatus } from '@admin-web/utilities/http';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

export const runtime = 'nodejs';

export async function OPTIONS() {
   return corsPreflight();
}

export async function POST(request: AdminWeb.Router.Proxy_Request) {
   const result = await trycatchAsync(async () => {
      const formData = await request.formData();
      const taskIdValue = formData.get('taskId');
      const fileValue = formData.get('file');

      const taskId = typeof taskIdValue === 'string' ? taskIdValue.trim() : '';
      if (!taskId) {
         throw new Error('services.task_attachment.task_not_found');
      }

      if (!(fileValue instanceof File)) {
         throw new Error('services.task_attachment.empty_file');
      }

      const { caller, supabase, task } = await assertCanAccessTask(taskId);

      const validation = validateAttachmentMeta({
         fileName: fileValue.name,
         mimeType: fileValue.type,
         fileSize: fileValue.size,
         maxBytes: STORAGE_LIMITS.DIRECT_UPLOAD_MAX_BYTES,
      });

      if (!validation.valid) {
         throw new Error(validation.errorKey);
      }

      const storageKey = buildTaskAttachmentStorageKey({
         teamId: task.team_id,
         taskId: task.id,
         fileName: fileValue.name,
      });

      const contentType = fileValue.type || 'application/octet-stream';
      const fileBuffer = Buffer.from(await fileValue.arrayBuffer());
      const storage = getStorageService();

      const uploaded = await storage.uploadObject({
         key: storageKey,
         body: fileBuffer,
         contentType,
      });

      const inserted = await supabase
         .from('task_attachment')
         .insert({
            task_id: task.id,
            uploaded_by: caller.account.id,
            storage_provider: uploaded.provider,
            storage_key: uploaded.key,
            file_name: fileValue.name.trim(),
            mime_type: contentType,
            file_size: fileValue.size,
         })
         .select('*')
         .single();

      if (inserted.error || !inserted.data) {
         await trycatchAsync(() => storage.deleteObject({ key: uploaded.key }));
         throw new Error(inserted.error?.message || 'services.task_attachment.register_failed');
      }

      const [attachment] = await enrichTaskAttachments(supabase, [inserted.data]);

      await broadcastWorkflowEvent({
         teamId: task.team_id,
         memberIds: [task.assignee_id],
         event: 'task_attachment_changed',
         payload: {
            taskId: task.id,
            teamId: task.team_id,
            delta: 1,
            actorId: caller.account.id,
         },
      });

      return {
         attachment,
      };
   });

   if (result.error) {
      return corsJson(
         {
            error: true,
            message: result.message,
         },
         resolveErrorStatus(result.message),
      );
   }

   return corsJson(
      {
         error: false,
         data: result.data,
      },
      201,
   );
}
