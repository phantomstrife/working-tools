'use server';

import { revalidatePath } from 'next/cache';

import { getServerClient } from '@admin-web/adapters/supabase/server';
import { getCurrentAccount } from '@admin-web/services/account/current';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

export const useServicesTeamRosterSync: Types.Service = async (request) => {
   const { teamId, accountIds } = request;

   const result = await trycatchAsync(async () => {
      const caller = await getCurrentAccount();

      if (caller.error || !caller.data.isSuperAdmin) {
         throw new Error('services.account.access_denied');
      }

      const supabase = await getServerClient();

      const existing = await supabase.from('team_account').select('account_id').eq('team_id', teamId);
      if (existing.error) {
         throw new Error(existing.error.message);
      }

      const desiredSet = new Set(accountIds.filter(Boolean));
      const currentIds = (existing.data ?? []).map((row) => row.account_id);
      const currentSet = new Set(currentIds);

      const toRemove = currentIds.filter((accId) => !desiredSet.has(accId));
      const toAdd = Array.from(desiredSet).filter((accId) => !currentSet.has(accId));

      if (toRemove.length > 0) {
         const removed = await supabase
            .from('team_account')
            .delete()
            .eq('team_id', teamId)
            .in('account_id', toRemove);

         if (removed.error) {
            throw new Error(removed.error.message);
         }
      }

      if (toAdd.length > 0) {
         const added = await supabase.from('team_account').insert(
            toAdd.map((accountId) => ({
               team_id: teamId,
               account_id: accountId,
            })),
         );

         if (added.error) {
            throw new Error(added.error.message);
         }
      }

      revalidatePath('/admin/teams');
      revalidatePath('/admin/accounts');
      revalidatePath('/leader/workflow');

      return {
         teamId,
         count: desiredSet.size,
      };
   });

   return result;
};
