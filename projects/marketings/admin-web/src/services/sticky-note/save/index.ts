'use server';

import { revalidatePath } from 'next/cache';

import { broadcastWorkflowEvent } from '@admin-web/adapters/realtime';
import { getServerClient } from '@admin-web/adapters/supabase/server';
import { DB_ERROR_CODES } from '@admin-web/constants/marketing-workflow';
import { getCurrentAccount } from '@admin-web/services/account/current';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function normalizeOptionalDate(raw?: string | null): string | null {
   const trimmed = (raw ?? '').trim();
   if (!trimmed) {
      return null;
   }
   if (!ISO_DATE_REGEX.test(trimmed)) {
      throw new Error('services.sticky_note.invalid_date');
   }
   return trimmed;
}

function normalizeOptionalText(raw?: string | null): string | null {
   const trimmed = (raw ?? '').trim();
   return trimmed || null;
}

function mapStickyNoteDbError(message?: string): string {
   if (!message) {
      return 'services.sticky_note.save_failed';
   }
   if (message.includes(DB_ERROR_CODES.STICKY_NOTE_SUBMISSION_REQUIRED_FOR_LEADER)) {
      return 'services.sticky_note.submission_required_for_leader';
   }
   if (message.includes(DB_ERROR_CODES.TEAM_MISMATCH_WITH_SUBMISSION)) {
      return 'services.sticky_note.team_mismatch_with_submission';
   }
   if (message.includes('CANNOT_CHANGE_TEAM_WITH_EXISTING_TASKS')) {
      return 'services.sticky_note.cannot_change_team_with_tasks';
   }
   return message;
}

export const useServicesStickyNoteSave: Types.Service = async (request) => {
   const result = await trycatchAsync(async () => {
      const caller = await getCurrentAccount();

      if (caller.error || (!caller.data.permissions.canAccessStickyNotes && !caller.data.isSuperAdmin)) {
         throw new Error('services.account.access_denied');
      }

      const trimmedTitle = request.title.trim();
      if (!trimmedTitle) {
         throw new Error('services.sticky_note.title_required');
      }

      const submissionId = request.submissionId?.trim() || null;
      if (!caller.data.isSuperAdmin && !submissionId) {
         throw new Error('services.sticky_note.submission_required_for_leader');
      }

      const supabase = await getServerClient();
      let resolvedTeamId = request.teamId.trim();

      if (submissionId) {
         const subQuery = await supabase
            .from('submission')
            .select('id, team_id')
            .eq('id', submissionId)
            .maybeSingle();

         if (subQuery.error || !subQuery.data) {
            throw new Error('services.submission.not_found');
         }

         resolvedTeamId = subQuery.data.team_id;
      }

      if (!resolvedTeamId) {
         throw new Error('services.sticky_note.team_required');
      }

      if (!caller.data.isSuperAdmin && !caller.data.teamIds.includes(resolvedTeamId)) {
         throw new Error('services.account.access_denied');
      }

      const contentFormatId = request.contentFormatId?.trim() || null;
      let statusId = request.statusId?.trim() || null;

      const optionIds = [
         ...(contentFormatId ? [contentFormatId] : []),
         ...(statusId ? [statusId] : []),
      ];

      if (optionIds.length > 0) {
         const optionQuery = await supabase
            .from('master_option')
            .select('id, category')
            .in('id', optionIds);

         if (optionQuery.error) {
            throw new Error(optionQuery.error.message || 'Failed to validate options.');
         }

         const map = new Map((optionQuery.data ?? []).map((opt) => [opt.id, opt.category]));
         if (contentFormatId && map.get(contentFormatId) !== 'content_format') {
            throw new Error('services.submission.invalid_option_category');
         }
         if (statusId && map.get(statusId) !== 'sticky_note_status') {
            throw new Error('services.submission.invalid_option_category');
         }
      }

      if (!request.id && !statusId) {
         const defaultStatus = await supabase
            .from('master_option')
            .select('id')
            .eq('category', 'sticky_note_status')
            .eq('is_active', true)
            .order('order_index', { ascending: true })
            .limit(1)
            .maybeSingle();

         statusId = defaultStatus.data?.id ?? null;
      }

      const inputDate = normalizeOptionalDate(request.inputDate);
      const deadline = normalizeOptionalDate(request.deadline);
      const airDate = normalizeOptionalDate(request.airDate);

      if (!request.id) {
         const inserted = await supabase
            .from('sticky_note')
            .insert({
               submission_id: submissionId,
               team_id: resolvedTeamId,
               created_by: caller.data.account.id,
               title: trimmedTitle,
               content: normalizeOptionalText(request.content),
               content_format_id: contentFormatId,
               content_direction_ref: normalizeOptionalText(request.contentDirectionRef),
               input_date: inputDate,
               output_requirement: normalizeOptionalText(request.outputRequirement),
               deadline,
               status_id: statusId,
               is_checked: Boolean(request.isChecked),
               air_date: airDate,
               notes: normalizeOptionalText(request.notes),
            })
            .select('*')
            .single();

         if (inserted.error || !inserted.data) {
            throw new Error(mapStickyNoteDbError(inserted.error?.message));
         }

         revalidatePath('/leader/sticky-notes');
         revalidatePath('/leader/submissions');

         await broadcastWorkflowEvent({
            teamId: inserted.data.team_id,
            event: 'sticky_note_sync',
            payload: {
               noteId: inserted.data.id,
               teamId: inserted.data.team_id,
               actorId: caller.data.account.id,
            },
         });

         return {
            stickyNote: inserted.data,
         };
      }

      const existingQuery = await supabase
         .from('sticky_note')
         .select('id, team_id')
         .eq('id', request.id)
         .maybeSingle();

      if (existingQuery.error || !existingQuery.data) {
         throw new Error('services.sticky_note.not_found');
      }

      if (!caller.data.isSuperAdmin && !caller.data.teamIds.includes(existingQuery.data.team_id)) {
         throw new Error('services.account.access_denied');
      }

      const updated = await supabase
         .from('sticky_note')
         .update({
            submission_id: submissionId,
            team_id: resolvedTeamId,
            title: trimmedTitle,
            content: normalizeOptionalText(request.content),
            content_format_id: contentFormatId,
            content_direction_ref: normalizeOptionalText(request.contentDirectionRef),
            input_date: inputDate,
            output_requirement: normalizeOptionalText(request.outputRequirement),
            deadline,
            status_id: statusId,
            is_checked: Boolean(request.isChecked),
            air_date: airDate,
            notes: normalizeOptionalText(request.notes),
         })
         .eq('id', request.id)
         .select('*')
         .single();

      if (updated.error || !updated.data) {
         throw new Error(mapStickyNoteDbError(updated.error?.message));
      }

      revalidatePath('/leader/sticky-notes');
      revalidatePath('/leader/submissions');

      await broadcastWorkflowEvent({
         teamId: updated.data.team_id,
         event: 'sticky_note_sync',
         payload: {
            noteId: updated.data.id,
            teamId: updated.data.team_id,
            actorId: caller.data.account.id,
         },
      });

      return {
         stickyNote: updated.data,
      };
   });

   return result;
};
