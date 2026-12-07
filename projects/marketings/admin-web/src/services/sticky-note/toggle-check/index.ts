'use server';

import { revalidatePath } from 'next/cache';

import { broadcastWorkflowEvent } from '@admin-web/adapters/realtime';
import { getServerClient } from '@admin-web/adapters/supabase/server';
import { getCurrentAccount } from '@admin-web/services/account/current';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

export const useServicesStickyNoteToggleCheck: Types.Service = async (request) => {
   const { id, isChecked } = request;

   const result = await trycatchAsync(async () => {
      const caller = await getCurrentAccount();

      if (caller.error || (!caller.data.permissions.canAccessStickyNotes && !caller.data.isSuperAdmin)) {
         throw new Error('services.account.access_denied');
      }

      const supabase = await getServerClient();
      const existing = await supabase.from('sticky_note').select('id, team_id').eq('id', id).maybeSingle();

      if (existing.error || !existing.data) {
         throw new Error('services.sticky_note.not_found');
      }

      if (!caller.data.isSuperAdmin && !caller.data.teamIds.includes(existing.data.team_id)) {
         throw new Error('services.account.access_denied');
      }

      const updated = await supabase
         .from('sticky_note')
         .update({ is_checked: isChecked })
         .eq('id', id)
         .select('*')
         .single();

      if (updated.error || !updated.data) {
         throw new Error(updated.error?.message || 'services.sticky_note.save_failed');
      }

      revalidatePath('/leader/sticky-notes');

      await broadcastWorkflowEvent({
         teamId: updated.data.team_id,
         event: 'sticky_note_checked',
         payload: {
            noteId: updated.data.id,
            teamId: updated.data.team_id,
            isChecked: updated.data.is_checked,
            actorId: caller.data.account.id,
         },
      });

      return {
         stickyNote: updated.data,
      };
   });

   return result;
};
