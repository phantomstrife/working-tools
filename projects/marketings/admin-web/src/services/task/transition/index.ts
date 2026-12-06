'use server';

import { revalidatePath } from 'next/cache';

import { broadcastWorkflowEvent } from '@admin-web/adapters/realtime';
import { getServerClient } from '@admin-web/adapters/supabase/server';
import { parseTransitionError } from '@admin-web/constants/marketing-workflow';
import { getCurrentAccount } from '@admin-web/services/account/current';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function mapTransitionDbError(rawMessage?: string): string {
   if (!rawMessage) {
      return 'services.task.transition_failed';
   }

   const parsed = parseTransitionError(rawMessage);
   if (parsed.kind === 'TRANSITION_NOT_ALLOWED') {
      return 'services.workflow.transition_not_allowed';
   }
   if (parsed.kind === 'REQUIRED_FIELD_MISSING') {
      if (parsed.missingField === 'attachment') {
         return 'services.workflow.missing_attachment';
      }
      if (parsed.missingField === 'notes') {
         return 'services.workflow.missing_notes';
      }
      if (parsed.missingField === 'air_date') {
         return 'services.workflow.missing_air_date';
      }
      if (parsed.missingField === 'checklist_complete') {
         return 'services.workflow.missing_checklist_complete';
      }
      if (parsed.missingField === 'reviewer') {
         return 'services.workflow.missing_reviewer';
      }
   }
   if (parsed.kind === 'MEMBER_FIELD_FORBIDDEN') {
      return 'services.task.member_field_forbidden';
   }

   return rawMessage;
}

export const useServicesTaskTransition: Types.Service = async (request) => {
   const { taskId, toColumnId, notes, airDate, reviewerId, checklist, targetPosition } = request;

   const result = await trycatchAsync(async () => {
      const caller = await getCurrentAccount();

      if (caller.error) {
         throw new Error('services.account.unauthenticated');
      }

      const supabase = await getServerClient();

      const existingQuery = await supabase
         .from('task')
         .select('id, team_id, assignee_id, column_id')
         .eq('id', taskId)
         .maybeSingle();

      if (existingQuery.error || !existingQuery.data) {
         throw new Error('services.task.not_found');
      }

      const existing = existingQuery.data;
      const canAccess =
         caller.data.isSuperAdmin ||
         (caller.data.permissions.canViewTeamTasks && caller.data.teamIds.includes(existing.team_id)) ||
         existing.assignee_id === caller.data.account.id;

      if (!canAccess) {
         throw new Error('services.account.access_denied');
      }

      let nextPosition = targetPosition;
      if (nextPosition === undefined && existing.column_id !== toColumnId) {
         const maxPosQuery = await supabase
            .from('task')
            .select('position')
            .eq('team_id', existing.team_id)
            .eq('column_id', toColumnId)
            .order('position', { ascending: false })
            .limit(1)
            .maybeSingle();

         nextPosition = typeof maxPosQuery.data?.position === 'number' ? maxPosQuery.data.position + 1 : 0;
      }

      const updatePayload: AdminWeb.Database.TaskUpdate = {
         column_id: toColumnId,
      };

      if (typeof nextPosition === 'number' && Number.isFinite(nextPosition)) {
         updatePayload.position = nextPosition;
      }

      const trimmedNotes = notes !== undefined ? notes?.trim() || null : undefined;
      if (trimmedNotes !== undefined) {
         updatePayload.notes = trimmedNotes;
      }

      if (airDate !== undefined) {
         const trimmedAirDate = airDate?.trim() || '';
         if (trimmedAirDate && !ISO_DATE_REGEX.test(trimmedAirDate)) {
            throw new Error('services.sticky_note.invalid_date');
         }
         updatePayload.air_date = trimmedAirDate || null;
      }

      if (reviewerId !== undefined) {
         updatePayload.reviewer_id = reviewerId?.trim() || null;
      }

      if (checklist !== undefined) {
         updatePayload.checklist = checklist
            .map((item) => ({
               id: String(item.id || '').trim() || crypto.randomUUID(),
               text: String(item.text || '').trim(),
               done: Boolean(item.done),
            }))
            .filter((item) => item.text.length > 0);
      }

      const updated = await supabase
         .from('task')
         .update(updatePayload)
         .eq('id', existing.id)
         .select('*')
         .single();

      if (updated.error || !updated.data) {
         throw new Error(mapTransitionDbError(updated.error?.message));
      }

      if (trimmedNotes && existing.column_id !== toColumnId) {
         await supabase.from('task_comment').insert({
            task_id: updated.data.id,
            author_id: caller.data.account.id,
            body: trimmedNotes,
            is_transition_note: true,
         });
      }

      revalidatePath('/leader/kanban');
      revalidatePath('/member/kanban');
      revalidatePath('/leader/calendar');
      revalidatePath('/member/calendar');
      revalidatePath('/leader/sticky-notes');

      await broadcastWorkflowEvent({
         teamId: updated.data.team_id,
         memberIds: [updated.data.assignee_id],
         event: 'task_moved',
         payload: {
            taskId: updated.data.id,
            teamId: updated.data.team_id,
            columnId: updated.data.column_id,
            position: updated.data.position,
            submittedAt: updated.data.submitted_at,
            actorId: caller.data.account.id,
         },
      });

      return {
         task: updated.data,
      };
   });

   return result;
};
