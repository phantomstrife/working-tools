'use server';

import { revalidatePath } from 'next/cache';

import { broadcastWorkflowEvent } from '@admin-web/adapters/realtime';
import { getServerClient } from '@admin-web/adapters/supabase/server';
import { getCurrentAccount } from '@admin-web/services/account/current';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export const useServicesStickyNoteCreateTask: Types.Service = async (request) => {
   const result = await trycatchAsync(async () => {
      const caller = await getCurrentAccount();

      if (
         caller.error ||
         (!caller.data.permissions.canManageTeamTasks &&
            !caller.data.permissions.canAccessStickyNotes &&
            !caller.data.isSuperAdmin)
      ) {
         throw new Error('services.account.access_denied');
      }

      const trimmedTitle = request.title.trim();
      const startDate = request.startDate.trim();
      const deadline = request.deadline.trim();
      const airDate = request.airDate?.trim() || null;

      if (!trimmedTitle) {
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
      if (!request.assigneeId.trim()) {
         throw new Error('services.sticky_note.assignee_required');
      }

      const supabase = await getServerClient();

      const noteQuery = await supabase
         .from('sticky_note')
         .select('id, team_id')
         .eq('id', request.stickyNoteId)
         .maybeSingle();

      if (noteQuery.error || !noteQuery.data) {
         throw new Error('services.sticky_note.not_found');
      }

      const note = noteQuery.data;
      if (!caller.data.isSuperAdmin && !caller.data.teamIds.includes(note.team_id)) {
         throw new Error('services.account.access_denied');
      }

      const teamColsQuery = await supabase
         .from('team_kanban_column')
         .select('column_id, is_initial, order_index')
         .eq('team_id', note.team_id)
         .eq('is_active', true)
         .order('order_index', { ascending: true });

      if (teamColsQuery.error) {
         throw new Error(teamColsQuery.error.message || 'Failed to read team Kanban columns.');
      }

      const activeColumns = teamColsQuery.data ?? [];
      const initialColumn = activeColumns.find((col) => col.is_initial) ?? activeColumns[0];

      if (!initialColumn) {
         throw new Error('services.sticky_note.team_workflow_not_configured');
      }

      const maxPosQuery = await supabase
         .from('task')
         .select('position')
         .eq('team_id', note.team_id)
         .eq('column_id', initialColumn.column_id)
         .order('position', { ascending: false })
         .limit(1)
         .maybeSingle();

      const nextPosition = typeof maxPosQuery.data?.position === 'number' ? maxPosQuery.data.position + 1 : 0;

      const cleanedLabels = (request.labels ?? [])
         .map((label) => label.trim())
         .filter((label) => label.length > 0);

      const inserted = await supabase
         .from('task')
         .insert({
            sticky_note_id: note.id,
            team_id: note.team_id,
            assignee_id: request.assigneeId.trim(),
            reviewer_id: request.reviewerId?.trim() || null,
            created_by: caller.data.account.id,
            column_id: initialColumn.column_id,
            position: nextPosition,
            title: trimmedTitle,
            description: request.description?.trim() || null,
            priority: request.priority ?? 'medium',
            task_type: request.taskType ?? 'task',
            estimated_hours:
               typeof request.estimatedHours === 'number' && !Number.isNaN(request.estimatedHours)
                  ? request.estimatedHours
                  : null,
            labels: cleanedLabels,
            start_date: startDate,
            deadline,
            air_date: airDate,
            notes: request.notes?.trim() || null,
         })
         .select('*')
         .single();

      if (inserted.error || !inserted.data) {
         throw new Error(inserted.error?.message || 'services.sticky_note.task_create_failed');
      }

      revalidatePath('/leader/sticky-notes');
      revalidatePath('/leader/kanban');
      revalidatePath('/member/kanban');
      revalidatePath('/leader/calendar');
      revalidatePath('/member/calendar');

      await Promise.all([
         broadcastWorkflowEvent({
            teamId: inserted.data.team_id,
            memberIds: [inserted.data.assignee_id],
            event: 'task_sync',
            payload: {
               taskId: inserted.data.id,
               teamId: inserted.data.team_id,
               actorId: caller.data.account.id,
            },
         }),
         broadcastWorkflowEvent({
            teamId: inserted.data.team_id,
            event: 'sticky_note_sync',
            payload: {
               noteId: note.id,
               teamId: inserted.data.team_id,
               actorId: caller.data.account.id,
            },
         }),
      ]);

      return {
         task: inserted.data,
      };
   });

   return result;
};
