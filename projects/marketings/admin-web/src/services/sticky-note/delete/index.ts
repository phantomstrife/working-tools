'use server';

import { revalidatePath } from 'next/cache';

import { broadcastWorkflowEvent } from '@admin-web/adapters/realtime';
import { getServerClient } from '@admin-web/adapters/supabase/server';
import { getCurrentAccount } from '@admin-web/services/account/current';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

export const useServicesStickyNoteDelete: Types.Service = async (request) => {
   const { id } = request;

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

      const deleted = await supabase.from('sticky_note').delete().eq('id', id).select('id').maybeSingle();

      if (deleted.error || !deleted.data) {
         throw new Error(deleted.error?.message || 'services.sticky_note.not_found');
      }

      revalidatePath('/leader/sticky-notes');
      revalidatePath('/leader/submissions');

      await broadcastWorkflowEvent({
         teamId: existing.data.team_id,
         event: 'sticky_note_sync',
         payload: {
            noteId: existing.data.id,
            teamId: existing.data.team_id,
            actorId: caller.data.account.id,
         },
      });

      return {
         id: deleted.data.id,
      };
   });

   return result;
};
