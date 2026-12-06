'use server';

import { revalidatePath } from 'next/cache';

import { broadcastWorkflowEvent } from '@admin-web/adapters/realtime';
import { getServerClient } from '@admin-web/adapters/supabase/server';
import { DB_ERROR_CODES } from '@admin-web/constants/marketing-workflow';
import { getCurrentAccount } from '@admin-web/services/account/current';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function mapTaskSaveError(rawMessage?: string): string {
   if (!rawMessage) {
      return 'services.task.save_failed';
   }
   if (rawMessage.includes(DB_ERROR_CODES.TASK_STICKY_NOTE_REQUIRED_FOR_LEADER)) {
      return 'services.task.sticky_note_required_for_leader';
   }
   if (rawMessage.includes(DB_ERROR_CODES.TEAM_MISMATCH_WITH_STICKY_NOTE)) {
      return 'services.task.team_mismatch_with_sticky_note';
   }
   if (rawMessage.includes(DB_ERROR_CODES.MEMBER_FIELD_UPDATE_FORBIDDEN)) {
      return 'services.task.member_field_forbidden';
   }
   return rawMessage;
}

function sanitizeChecklist(items: AdminWeb.Database.TaskChecklistItem[]): AdminWeb.Database.TaskChecklistItem[] {
   return items
      .map((item) => ({
         id: String(item.id || '').trim() || crypto.randomUUID(),
         text: String(item.text || '').trim(),
         done: Boolean(item.done),
      }))
      .filter((item) => item.text.length > 0);
}

function sanitizeLabels(labels?: string[]): string[] {
   if (!labels) {
      return [];
   }
   return Array.from(new Set(labels.map((label) => label.trim()).filter((label) => label.length > 0)));
}

export const useServicesTaskSave: Types.Service = async (request) => {
   const result = await trycatchAsync(async () => {
      const caller = await getCurrentAccount();

      if (caller.error) {
         throw new Error('services.account.unauthenticated');
      }

      const supabase = await getServerClient();
      const canManage = caller.data.isSuperAdmin || caller.data.permissions.canManageTeamTasks;
      const isPartialUpdate = Boolean(request.id && request.title === undefined);

      if (!canManage || isPartialUpdate) {
         if (!request.id) {
            throw new Error('services.account.access_denied');
         }

         const existing = await supabase
            .from('task')
            .select('id, team_id, assignee_id, air_date')
            .eq('id', request.id)
            .maybeSingle();

         if (existing.error || !existing.data) {
            throw new Error('services.task.not_found');
         }

         const canAccess =
            caller.data.isSuperAdmin ||
            (caller.data.permissions.canViewTeamTasks && caller.data.teamIds.includes(existing.data.team_id)) ||
            existing.data.assignee_id === caller.data.account.id;

         if (!canAccess) {
            throw new Error('services.account.access_denied');
         }

         const quickPayload: AdminWeb.Database.TaskUpdate = {};
         if (request.notes !== undefined) {
            quickPayload.notes = request.notes?.trim() || null;
         }
         if (request.airDate !== undefined) {
            const trimmedAir = request.airDate?.trim() || '';
            if (trimmedAir && !ISO_DATE_REGEX.test(trimmedAir)) {
               throw new Error('services.sticky_note.invalid_date');
            }
            quickPayload.air_date = trimmedAir || null;
         }
         if (request.checklist !== undefined) {
            quickPayload.checklist = sanitizeChecklist(request.checklist);
         }
         if (request.reviewerId !== undefined) {
            quickPayload.reviewer_id = request.reviewerId?.trim() || null;
         }

         const updatedQuickTask = await supabase
            .from('task')
            .update(quickPayload)
            .eq('id', existing.data.id)
            .select('*')
            .single();

         if (updatedQuickTask.error || !updatedQuickTask.data) {
            throw new Error(mapTaskSaveError(updatedQuickTask.error?.message));
         }

         revalidatePath('/member/kanban');
         revalidatePath('/leader/kanban');
         revalidatePath('/member/calendar');
         revalidatePath('/leader/calendar');

         if (
            request.checklist !== undefined &&
            request.airDate === undefined &&
            request.notes === undefined &&
            request.reviewerId === undefined
         ) {
            await broadcastWorkflowEvent({
               teamId: existing.data.team_id,
               memberIds: [updatedQuickTask.data.assignee_id],
               event: 'task_checklist_updated',
               payload: {
                  taskId: updatedQuickTask.data.id,
                  teamId: existing.data.team_id,
                  checklist: updatedQuickTask.data.checklist,
                  actorId: caller.data.account.id,
               },
            });
         } else if (
            request.airDate !== undefined &&
            request.notes === undefined &&
            request.checklist === undefined &&
            request.reviewerId === undefined
         ) {
            await broadcastWorkflowEvent({
               teamId: existing.data.team_id,
               memberIds: [updatedQuickTask.data.assignee_id],
               event: 'task_air_date_updated',
               payload: {
                  taskId: updatedQuickTask.data.id,
                  teamId: existing.data.team_id,
                  airDate: updatedQuickTask.data.air_date,
                  actorId: caller.data.account.id,
               },
            });
         } else {
            await broadcastWorkflowEvent({
               teamId: existing.data.team_id,
               memberIds: [updatedQuickTask.data.assignee_id],
               event: 'task_sync',
               payload: {
                  taskId: updatedQuickTask.data.id,
                  teamId: existing.data.team_id,
                  actorId: caller.data.account.id,
               },
            });
         }

         return {
            task: updatedQuickTask.data,
         };
      }

      const title = (request.title ?? '').trim();
      const startDate = (request.startDate ?? '').trim();
      const deadline = (request.deadline ?? '').trim();
      const airDate = request.airDate?.trim() || null;
      const assigneeId = (request.assigneeId ?? '').trim();
      const reviewerId = request.reviewerId?.trim() || null;
      const stickyNoteId = request.stickyNoteId?.trim() || null;
      const priority: AdminWeb.Database.Task_Priority = request.priority ?? 'medium';
      const taskType: AdminWeb.Database.Task_Type = request.taskType ?? 'task';
      const labels = sanitizeLabels(request.labels);
      const estimatedHours =
         typeof request.estimatedHours === 'number' && Number.isFinite(request.estimatedHours)
            ? request.estimatedHours
            : null;

      if (!title) {
         throw new Error('services.sticky_note.task_title_required');
      }
      if (!ISO_DATE_REGEX.test(startDate) || !ISO_DATE_REGEX.test(deadline)) {
         throw new Error('services.sticky_note.invalid_date');
      }
      if (deadline < startDate) {
         throw new Error('services.sticky_note.deadline_before_start');
      }
      if (airDate && !ISO_DATE_REGEX.test(airDate)) {
         throw new Error('services.sticky_note.invalid_date');
      }
      if (!assigneeId) {
         throw new Error('services.sticky_note.assignee_required');
      }

      if (!caller.data.isSuperAdmin && !stickyNoteId) {
         throw new Error('services.task.sticky_note_required_for_leader');
      }

      let resolvedTeamId = request.teamId.trim();
      if (stickyNoteId) {
         const noteQuery = await supabase
            .from('sticky_note')
            .select('id, team_id')
            .eq('id', stickyNoteId)
            .maybeSingle();

         if (noteQuery.error || !noteQuery.data) {
            throw new Error('services.sticky_note.not_found');
         }

         resolvedTeamId = noteQuery.data.team_id;
      }

      if (!caller.data.isSuperAdmin && !caller.data.teamIds.includes(resolvedTeamId)) {
         throw new Error('services.account.access_denied');
      }

      if (!request.id) {
         let targetColumnId = request.columnId?.trim() || '';

         if (!targetColumnId) {
            const colsQuery = await supabase
               .from('team_kanban_column')
               .select('column_id, is_initial, order_index')
               .eq('team_id', resolvedTeamId)
               .eq('is_active', true)
               .order('order_index', { ascending: true });

            const activeCols = colsQuery.data ?? [];
            const initialCol = activeCols.find((col) => col.is_initial) ?? activeCols[0];

            if (!initialCol) {
               throw new Error('services.sticky_note.team_workflow_not_configured');
            }
            targetColumnId = initialCol.column_id;
         }

         const maxPosQuery = await supabase
            .from('task')
            .select('position')
            .eq('team_id', resolvedTeamId)
            .eq('column_id', targetColumnId)
            .order('position', { ascending: false })
            .limit(1)
            .maybeSingle();

         const nextPosition = typeof maxPosQuery.data?.position === 'number' ? maxPosQuery.data.position + 1 : 0;

         const inserted = await supabase
            .from('task')
            .insert({
               sticky_note_id: stickyNoteId,
               team_id: resolvedTeamId,
               assignee_id: assigneeId,
               reviewer_id: reviewerId,
               created_by: caller.data.account.id,
               column_id: targetColumnId,
               position: nextPosition,
               title,
               description: request.description?.trim() || null,
               priority,
               task_type: taskType,
               labels,
               estimated_hours: estimatedHours,
               checklist: request.checklist ? sanitizeChecklist(request.checklist) : [],
               start_date: startDate,
               deadline,
               air_date: airDate,
               notes: request.notes?.trim() || null,
            })
            .select('*')
            .single();

         if (inserted.error || !inserted.data) {
            throw new Error(mapTaskSaveError(inserted.error?.message));
         }

         revalidatePath('/leader/kanban');
         revalidatePath('/member/kanban');
         revalidatePath('/leader/calendar');
         revalidatePath('/member/calendar');
         revalidatePath('/leader/sticky-notes');

         await broadcastWorkflowEvent({
            teamId: inserted.data.team_id,
            memberIds: [inserted.data.assignee_id],
            event: 'task_sync',
            payload: {
               taskId: inserted.data.id,
               teamId: inserted.data.team_id,
               actorId: caller.data.account.id,
            },
         });

         return {
            task: inserted.data,
         };
      }

      const existingTask = await supabase
         .from('task')
         .select(
            'id, team_id, assignee_id, reviewer_id, title, description, priority, task_type, estimated_hours, start_date, deadline, notes, sticky_note_id, air_date',
         )
         .eq('id', request.id)
         .maybeSingle();

      if (existingTask.error || !existingTask.data) {
         throw new Error('services.task.not_found');
      }

      if (!caller.data.isSuperAdmin && !caller.data.teamIds.includes(existingTask.data.team_id)) {
         throw new Error('services.account.access_denied');
      }

      const updatePayload: AdminWeb.Database.TaskUpdate = {
         sticky_note_id: stickyNoteId,
         team_id: resolvedTeamId,
         assignee_id: assigneeId,
         reviewer_id: reviewerId,
         title,
         description: request.description?.trim() || null,
         priority,
         task_type: taskType,
         labels,
         estimated_hours: estimatedHours,
         start_date: startDate,
         deadline,
         air_date: airDate,
         notes: request.notes?.trim() || null,
      };

      if (request.checklist !== undefined) {
         updatePayload.checklist = sanitizeChecklist(request.checklist);
      }

      const updated = await supabase
         .from('task')
         .update(updatePayload)
         .eq('id', existingTask.data.id)
         .select('*')
         .single();

      if (updated.error || !updated.data) {
         throw new Error(mapTaskSaveError(updated.error?.message));
      }

      revalidatePath('/leader/kanban');
      revalidatePath('/member/kanban');
      revalidatePath('/leader/calendar');
      revalidatePath('/member/calendar');
      revalidatePath('/leader/sticky-notes');

      const onlyAirDateChanged =
         existingTask.data.assignee_id === updated.data.assignee_id &&
         existingTask.data.reviewer_id === updated.data.reviewer_id &&
         existingTask.data.title === updated.data.title &&
         existingTask.data.description === updated.data.description &&
         existingTask.data.priority === updated.data.priority &&
         existingTask.data.task_type === updated.data.task_type &&
         existingTask.data.estimated_hours === updated.data.estimated_hours &&
         existingTask.data.start_date === updated.data.start_date &&
         existingTask.data.deadline === updated.data.deadline &&
         existingTask.data.notes === updated.data.notes &&
         existingTask.data.sticky_note_id === updated.data.sticky_note_id &&
         existingTask.data.air_date !== updated.data.air_date;

      if (onlyAirDateChanged) {
         await broadcastWorkflowEvent({
            teamId: updated.data.team_id,
            memberIds: [updated.data.assignee_id],
            event: 'task_air_date_updated',
            payload: {
               taskId: updated.data.id,
               teamId: updated.data.team_id,
               airDate: updated.data.air_date,
               actorId: caller.data.account.id,
            },
         });
      } else {
         await broadcastWorkflowEvent({
            teamId: updated.data.team_id,
            memberIds: [existingTask.data.assignee_id, updated.data.assignee_id],
            event: 'task_sync',
            payload: {
               taskId: updated.data.id,
               teamId: updated.data.team_id,
               actorId: caller.data.account.id,
            },
         });
      }

      return {
         task: updated.data,
      };
   });

   return result;
};
