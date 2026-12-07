'use server';

import { revalidatePath } from 'next/cache';

import { broadcastWorkflowEvent } from '@admin-web/adapters/realtime';
import { getServerClient } from '@admin-web/adapters/supabase/server';
import { getCurrentAccount } from '@admin-web/services/account/current';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

export const useServicesSubmissionUpdateStatus: Types.Service = async (request) => {
   const { id, statusId } = request;

   const result = await trycatchAsync(async () => {
      const caller = await getCurrentAccount();

      if (caller.error || (!caller.data.isLeader && !caller.data.isSuperAdmin)) {
         throw new Error('services.account.access_denied');
      }

      const supabase = await getServerClient();

      if (statusId) {
         const optionCheck = await supabase
            .from('master_option')
            .select('id, category')
            .eq('id', statusId)
            .maybeSingle();

         if (optionCheck.error || optionCheck.data?.category !== 'submission_status') {
            throw new Error('services.submission.invalid_option_category');
         }
      }

      const existing = await supabase
         .from('submission')
         .select('id, team_id, member_id')
         .eq('id', id)
         .maybeSingle();

      if (existing.error || !existing.data) {
         throw new Error('services.submission.not_found');
      }

      if (caller.data.isLeader && !caller.data.teamIds.includes(existing.data.team_id)) {
         throw new Error('services.account.access_denied');
      }

      const updated = await supabase
         .from('submission')
         .update({ status_id: statusId })
         .eq('id', id)
         .select('*')
         .single();

      if (updated.error || !updated.data) {
         throw new Error(updated.error?.message || 'services.submission.save_failed');
      }

      revalidatePath('/member/submissions');
      revalidatePath('/leader/submissions');

      await broadcastWorkflowEvent({
         teamId: updated.data.team_id,
         memberIds: [existing.data.member_id],
         event: 'submission_status_updated',
         payload: {
            submissionId: updated.data.id,
            teamId: updated.data.team_id,
            statusId: updated.data.status_id,
            actorId: caller.data.account.id,
         },
      });

      return {
         submission: updated.data,
      };
   });

   return result;
};
