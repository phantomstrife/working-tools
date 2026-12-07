'use server';

import { revalidatePath } from 'next/cache';

import { broadcastWorkflowEvent } from '@admin-web/adapters/realtime';
import { getServerClient } from '@admin-web/adapters/supabase/server';
import { getCurrentAccount } from '@admin-web/services/account/current';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export const useServicesSubmissionSave: Types.Service = async (request) => {
   const {
      id,
      teamId,
      memberId,
      eventName,
      eventDate,
      brandName,
      memberRoleName,
      submitTypeName,
      eventBrief,
      statusId,
   } = request;

   const result = await trycatchAsync(async () => {
      const caller = await getCurrentAccount();

      if (caller.error) {
         throw new Error('services.account.unauthenticated');
      }

      const trimmedEventName = eventName.trim();
      const trimmedBrief = eventBrief.trim();
      const trimmedEventDate = eventDate.trim();
      const trimmedBrandName = brandName.trim();
      const trimmedMemberRoleName = memberRoleName.trim();
      const trimmedSubmitTypeName = submitTypeName.trim();

      if (!trimmedEventName) {
         throw new Error('services.submission.event_name_required');
      }
      if (!ISO_DATE_REGEX.test(trimmedEventDate)) {
         throw new Error('services.submission.invalid_event_date');
      }
      if (!trimmedBrief) {
         throw new Error('services.submission.event_brief_required');
      }
      if (!teamId || !trimmedBrandName || !trimmedMemberRoleName || !trimmedSubmitTypeName) {
         throw new Error('services.submission.required_fields_missing');
      }

      const supabase = await getServerClient();

      if (statusId) {
         const statusQuery = await supabase
            .from('master_option')
            .select('id, category')
            .eq('id', statusId)
            .maybeSingle();

         if (statusQuery.error) {
            throw new Error(statusQuery.error.message || 'Failed to validate submission status.');
         }

         if (statusQuery.data?.category !== 'submission_status') {
            throw new Error('services.submission.invalid_option_category');
         }
      }

      if (!id) {
         if (caller.data.isLeader) {
            throw new Error('services.submission.leader_create_forbidden');
         }

         if (caller.data.isMember && !caller.data.teamIds.includes(teamId)) {
            throw new Error('services.account.access_denied');
         }

         let resolvedStatusId: string | null = caller.data.isSuperAdmin ? (statusId ?? null) : null;

         if (!resolvedStatusId) {
            const defaultStatusQuery = await supabase
               .from('master_option')
               .select('id')
               .eq('category', 'submission_status')
               .eq('is_active', true)
               .order('order_index', { ascending: true })
               .limit(1)
               .maybeSingle();

            resolvedStatusId = defaultStatusQuery.data?.id ?? null;
         }

         const resolvedMemberId = caller.data.isSuperAdmin
            ? memberId?.trim() || caller.data.account.id
            : caller.data.account.id;

         const inserted = await supabase
            .from('submission')
            .insert({
               team_id: teamId,
               member_id: resolvedMemberId,
               event_name: trimmedEventName,
               event_date: trimmedEventDate,
               brand_id: null,
               member_role_id: null,
               submit_type_id: null,
               brand_name: trimmedBrandName,
               member_role_name: trimmedMemberRoleName,
               submit_type_name: trimmedSubmitTypeName,
               event_brief: trimmedBrief,
               status_id: resolvedStatusId,
            })
            .select('*')
            .single();

         if (inserted.error || !inserted.data) {
            throw new Error(inserted.error?.message || 'services.submission.save_failed');
         }

         revalidatePath('/member');
         revalidatePath('/member/submissions');
         revalidatePath('/leader/submissions');

         await broadcastWorkflowEvent({
            teamId: inserted.data.team_id,
            memberIds: [inserted.data.member_id],
            event: 'submission_sync',
            payload: {
               submissionId: inserted.data.id,
               teamId: inserted.data.team_id,
               actorId: caller.data.account.id,
            },
         });

         return {
            submission: inserted.data,
         };
      }

      const existingQuery = await supabase.from('submission').select('*').eq('id', id).maybeSingle();

      if (existingQuery.error) {
         throw new Error(existingQuery.error.message || 'Failed to read submission.');
      }

      const existing = existingQuery.data;
      if (!existing) {
         throw new Error('services.submission.not_found');
      }

      if (caller.data.isMember) {
         if (existing.member_id !== caller.data.account.id || !caller.data.teamIds.includes(teamId)) {
            throw new Error('services.account.access_denied');
         }
      } else if (caller.data.isLeader) {
         if (!caller.data.teamIds.includes(existing.team_id)) {
            throw new Error('services.account.access_denied');
         }
      }

      const updatePayload: AdminWeb.Database.SubmissionUpdate = {
         event_name: trimmedEventName,
         event_date: trimmedEventDate,
         brand_name: trimmedBrandName,
         member_role_name: trimmedMemberRoleName,
         submit_type_name: trimmedSubmitTypeName,
         event_brief: trimmedBrief,
      };

      if (caller.data.isMember) {
         updatePayload.team_id = teamId;
      } else if (caller.data.isLeader) {
         if (statusId !== undefined) {
            updatePayload.status_id = statusId;
         }
      } else if (caller.data.isSuperAdmin) {
         updatePayload.team_id = teamId;
         if (memberId?.trim()) {
            updatePayload.member_id = memberId.trim();
         }
         if (statusId !== undefined) {
            updatePayload.status_id = statusId;
         }
      }

      const updated = await supabase
         .from('submission')
         .update(updatePayload)
         .eq('id', existing.id)
         .select('*')
         .single();

      if (updated.error || !updated.data) {
         throw new Error(updated.error?.message || 'services.submission.save_failed');
      }

      revalidatePath('/member');
      revalidatePath('/member/submissions');
      revalidatePath('/leader/submissions');

      await broadcastWorkflowEvent({
         teamId: updated.data.team_id,
         memberIds: [existing.member_id, updated.data.member_id],
         event: 'submission_sync',
         payload: {
            submissionId: updated.data.id,
            teamId: updated.data.team_id,
            actorId: caller.data.account.id,
         },
      });

      return {
         submission: updated.data,
      };
   });

   return result;
};
