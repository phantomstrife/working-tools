'use server';

import { revalidatePath } from 'next/cache';

import { getServerClient } from '@admin-web/adapters/supabase/server';
import { getCurrentAccount } from '@admin-web/services/account/current';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

export const useServicesRoleDelete: Types.Service = async (request) => {
   const { id } = request;

   const result = await trycatchAsync(async () => {
      const caller = await getCurrentAccount();

      if (caller.error || !caller.data.isSuperAdmin) {
         throw new Error('services.account.access_denied');
      }

      const supabase = await getServerClient();
      const target = await supabase
         .from('workspace_role')
         .select('id, code, is_system')
         .eq('id', id)
         .maybeSingle();

      if (target.error || !target.data) {
         throw new Error('services.role.not_found');
      }

      if (target.data.is_system) {
         throw new Error('services.role.system_role_protected');
      }

      const assignedCount = await supabase
         .from('account')
         .select('id', { count: 'exact', head: true })
         .eq('role_code', target.data.code);

      if ((assignedCount.count ?? 0) > 0) {
         throw new Error('services.role.in_use_by_accounts');
      }

      const deleted = await supabase.from('workspace_role').delete().eq('id', id);
      if (deleted.error) {
         if (deleted.error.code === '23503') {
            throw new Error('services.role.in_use_by_accounts');
         }
         throw new Error(deleted.error.message || 'services.role.delete_failed');
      }

      revalidatePath('/admin');
      revalidatePath('/admin/roles');
      revalidatePath('/admin/accounts');
      revalidatePath('/admin/kanban');
      revalidatePath('/leader/workflow');

      return { id };
   });

   return result;
};
