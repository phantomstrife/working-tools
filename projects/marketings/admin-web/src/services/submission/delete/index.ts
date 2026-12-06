'use server';

import { revalidatePath } from 'next/cache';

import { broadcastWorkflowEvent } from '@admin-web/adapters/realtime';
import { getServerClient } from '@admin-web/adapters/supabase/server';
import { getCurrentAccount } from '@admin-web/services/account/current';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

export const useServicesSubmissionDelete: Types.Service = async (request) => {
   const { id } = request;

   const result = await trycatchAsync(async () => {
      const caller = await getCurrentAccount();

      if (caller.error || !caller.data.isSuperAdmin) {
         throw new Error('services.account.access_denied');
      }

      const supabase = await getServerClient();
      const deleted = await supabase
         .from('submission')
         .delete()
         .eq('id', id)
         .select('id, team_id, member_id')
         .maybeSingle();

      if (deleted.error || !deleted.data) {
         throw new Error(deleted.error?.message || 'services.submission.not_found');
      }

      revalidatePath('/member');
      revalidatePath('/member/submissions');
      revalidatePath('/leader/submissions');

      await broadcastWorkflowEvent({
         teamId: deleted.data.team_id,
         memberIds: [deleted.data.member_id],
         event: 'submission_sync',
         payload: {
            submissionId: deleted.data.id,
            teamId: deleted.data.team_id,
            actorId: caller.data.account.id,
         },
      });

      return {
         id: deleted.data.id,
      };
   });

   return result;
};
