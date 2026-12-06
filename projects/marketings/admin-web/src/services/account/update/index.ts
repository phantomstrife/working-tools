'use server';

import { revalidatePath } from 'next/cache';

import { getServerClient } from '@admin-web/adapters/supabase/server';
import { getCurrentAccount } from '@admin-web/services/account/current';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

export const useServicesAccountUpdate: Types.Service = async (request) => {
   const { id, fullName, roleCode, isActive, teamIds } = request;

   const result = await trycatchAsync(async () => {
      const caller = await getCurrentAccount();

      if (caller.error || !caller.data.isSuperAdmin) {
         throw new Error('services.account.access_denied');
      }

      const normalizedRoleCode = roleCode.trim().toLowerCase();

      // Self-Lockout Guard: prevent demoting or deactivating own super_admin account
      if (id === caller.data.account.id && (normalizedRoleCode !== 'super_admin' || !isActive)) {
         throw new Error('services.account.self_lockout_forbidden');
      }

      const supabase = await getServerClient();

      const roleLookup = await supabase
         .from('workspace_role')
         .select('code, base_role, is_active')
         .eq('code', normalizedRoleCode)
         .maybeSingle();

      if (roleLookup.error || !roleLookup.data || !roleLookup.data.is_active) {
         throw new Error('services.role.not_found');
      }

      const updated = await supabase
         .from('account')
         .update({
            full_name: fullName.trim(),
            role: roleLookup.data.base_role,
            role_code: normalizedRoleCode,
            is_active: isActive,
         })
         .eq('id', id)
         .select('*')
         .single();

      if (updated.error || !updated.data) {
         throw new Error(updated.error?.message || 'services.account.not_found');
      }

      const existingAssignments = await supabase.from('team_account').select('team_id').eq('account_id', id);
      if (existingAssignments.error) {
         throw new Error(existingAssignments.error.message);
      }

      const desiredSet = new Set(teamIds.filter(Boolean));
      const currentIds = (existingAssignments.data ?? []).map((row) => row.team_id);
      const currentSet = new Set(currentIds);

      const toRemove = currentIds.filter((teamId) => !desiredSet.has(teamId));
      const toAdd = Array.from(desiredSet).filter((teamId) => !currentSet.has(teamId));

      if (toRemove.length > 0) {
         const removed = await supabase
            .from('team_account')
            .delete()
            .eq('account_id', id)
            .in('team_id', toRemove);

         if (removed.error) {
            throw new Error(removed.error.message);
         }
      }

      if (toAdd.length > 0) {
         const added = await supabase.from('team_account').insert(
            toAdd.map((teamId) => ({
               team_id: teamId,
               account_id: id,
            })),
         );

         if (added.error) {
            throw new Error(added.error.message);
         }
      }

      revalidatePath('/admin');
      revalidatePath('/admin/accounts');
      revalidatePath('/admin/roles');
      revalidatePath('/admin/teams');
      revalidatePath('/leader/workflow');

      return {
         account: updated.data,
      };
   });

   return result;
};
