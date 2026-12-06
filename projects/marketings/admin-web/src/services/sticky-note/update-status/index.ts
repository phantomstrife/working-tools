'use server';

import { revalidatePath } from 'next/cache';

import { broadcastWorkflowEvent } from '@admin-web/adapters/realtime';
import { getServerClient } from '@admin-web/adapters/supabase/server';
import { getCurrentAccount } from '@admin-web/services/account/current';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

export const useServicesStickyNoteUpdateStatus: Types.Service = async (request) => {
   const { id, statusId } = request;

   const result = await trycatchAsync(async () => {
      const caller = await getCurrentAccount();

      if (caller.error || (!caller.data.permissions.canAccessStickyNotes && !caller.data.isSuperAdmin)) {
         throw new Error('services.account.access_denied');
      }

      const supabase = await getServerClient();

      if (statusId) {
         const optCheck = await supabase
            .from('master_option')
            .select('id, category')
            .eq('id', statusId)
            .maybeSingle();

         if (optCheck.error || optCheck.data?.category !== 'sticky_note_status') {
            throw new Error('services.submission.invalid_option_category');
         }
      }

      const existing = await supabase.from('sticky_note').select('id, team_id').eq('id', id).maybeSingle();

      if (existing.error || !existing.data) {
         throw new Error('services.sticky_note.not_found');
      }

      if (!caller.data.isSuperAdmin && !caller.data.teamIds.includes(existing.data.team_id)) {
         throw new Error('services.account.access_denied');
      }

      const updated = await supabase
         .from('sticky_note')
         .update({ status_id: statusId })
         .eq('id', id)
         .select('*')
         .single();

      if (updated.error || !updated.data) {
         throw new Error(updated.error?.message || 'services.sticky_note.save_failed');
      }

      revalidatePath('/leader/sticky-notes');

      await broadcastWorkflowEvent({
         teamId: updated.data.team_id,
         event: 'sticky_note_status_updated',
         payload: {
            noteId: updated.data.id,
            teamId: updated.data.team_id,
            statusId: updated.data.status_id,
            actorId: caller.data.account.id,
         },
      });

      return {
         stickyNote: updated.data,
      };
   });

   return result;
};
