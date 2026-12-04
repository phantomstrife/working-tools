'use server';

import { revalidatePath } from 'next/cache';

import { getServerClient } from '@admin-web/adapters/supabase/server';
import { getCurrentAccount } from '@admin-web/services/account/current';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

export const useServicesKanbanColumnReorder: Types.Service = async (request) => {
   const { id, direction } = request;

   const result = await trycatchAsync(async () => {
      const caller = await getCurrentAccount();

      if (caller.error || !caller.data.isSuperAdmin) {
         throw new Error('services.account.access_denied');
      }

      const supabase = await getServerClient();
      const listQuery = await supabase
         .from('kanban_column')
         .select('id, default_order_index, created_at')
         .order('default_order_index', { ascending: true })
         .order('created_at', { ascending: true });

      if (listQuery.error) {
         throw new Error(listQuery.error.message);
      }

      const items = [...(listQuery.data ?? [])];
      const currentIndex = items.findIndex((item) => item.id === id);
      const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;

      if (currentIndex === -1 || targetIndex < 0 || targetIndex >= items.length) {
         return { success: true as const };
      }

      const [moved] = items.splice(currentIndex, 1);
      items.splice(targetIndex, 0, moved);

      await Promise.all(
         items.map((item, idx) =>
            supabase.from('kanban_column').update({ default_order_index: idx }).eq('id', item.id),
         ),
      );

      revalidatePath('/admin/kanban');
      revalidatePath('/leader/workflow');

      return {
         success: true as const,
      };
   });

   return result;
};
