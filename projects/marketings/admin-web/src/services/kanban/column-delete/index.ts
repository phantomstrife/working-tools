'use server';

import { revalidatePath } from 'next/cache';

import { getServerClient } from '@admin-web/adapters/supabase/server';
import { getCurrentAccount } from '@admin-web/services/account/current';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

export const useServicesKanbanColumnDelete: Types.Service = async (request) => {
   const { id } = request;

   const result = await trycatchAsync(async () => {
      const caller = await getCurrentAccount();

      if (caller.error || !caller.data.isSuperAdmin) {
         throw new Error('services.account.access_denied');
      }

      const supabase = await getServerClient();

      // Check if tasks or team_kanban_column reference this column before deleting
      const [tasksRef, teamColsRef] = await Promise.all([
         supabase.from('task').select('id', { count: 'exact', head: true }).eq('column_id', id),
         supabase.from('team_kanban_column').select('id', { count: 'exact', head: true }).eq('column_id', id),
      ]);

      if ((tasksRef.count ?? 0) > 0 || (teamColsRef.count ?? 0) > 0) {
         throw new Error('services.kanban.column_in_use');
      }

      const deleted = await supabase.from('kanban_column').delete().eq('id', id);

      if (deleted.error) {
         if (deleted.error.code === '23503') {
            throw new Error('services.kanban.column_in_use');
         }
         throw new Error(deleted.error.message);
      }

      revalidatePath('/admin');
      revalidatePath('/admin/kanban');
      revalidatePath('/leader/workflow');

      return {
         id,
      };
   });

   return result;
};
