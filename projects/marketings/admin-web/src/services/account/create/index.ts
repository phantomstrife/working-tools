'use server';

import { revalidatePath } from 'next/cache';

import { getAdminClient } from '@admin-web/adapters/supabase/admin';
import { getCurrentAccount } from '@admin-web/services/account/current';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

export const useServicesAccountCreate: Types.Service = async (request) => {
   const { mode, email, password = '', fullName, roleCode, teamIds } = request;

   const result = await trycatchAsync(async () => {
      const caller = await getCurrentAccount();

      if (caller.error || !caller.data.isSuperAdmin) {
         throw new Error('services.account.access_denied');
      }

      const normalizedEmail = email.trim().toLowerCase();
      const normalizedName = fullName.trim();
      const normalizedRoleCode = roleCode.trim().toLowerCase();

      if (!normalizedEmail || normalizedName.length < 2) {
         throw new Error('services.account.invalid_credentials');
      }

      if (mode === 'create_password' && password.length < 6) {
         throw new Error('features.admin.accounts.validation.password_min');
      }

      const adminSupabase = getAdminClient();

      const roleLookup = await adminSupabase
         .from('workspace_role')
         .select('code, base_role, is_active')
         .eq('code', normalizedRoleCode)
         .maybeSingle();

      if (roleLookup.error || !roleLookup.data || !roleLookup.data.is_active) {
         throw new Error('services.role.not_found');
      }

      const baseRole = roleLookup.data.base_role;

      let userId: string | undefined;

      if (mode === 'create_password') {
         const created = await adminSupabase.auth.admin.createUser({
            email: normalizedEmail,
            password,
            email_confirm: true,
            user_metadata: {
               full_name: normalizedName,
               role: baseRole,
               role_code: normalizedRoleCode,
            },
         });

         if (created.error || !created.data.user) {
            if (created.error?.message?.toLowerCase().includes('already')) {
               throw new Error('services.account.email_already_exists');
            }
            throw new Error(created.error?.message || 'Failed to create Auth user.');
         }

         userId = created.data.user.id;
      } else {
         const invited = await adminSupabase.auth.admin.inviteUserByEmail(normalizedEmail, {
            data: {
               full_name: normalizedName,
               role: baseRole,
               role_code: normalizedRoleCode,
            },
         });

         if (invited.error || !invited.data.user) {
            if (invited.error?.message?.toLowerCase().includes('already')) {
               throw new Error('services.account.email_already_exists');
            }
            throw new Error(invited.error?.message || 'Failed to invite Auth user.');
         }

         userId = invited.data.user.id;
      }

      const upsertedAccount = await adminSupabase
         .from('account')
         .upsert(
            {
               id: userId,
               email: normalizedEmail,
               full_name: normalizedName,
               role: baseRole,
               role_code: normalizedRoleCode,
               is_active: true,
            },
            { onConflict: 'id' },
         )
         .select('*')
         .single();

      if (upsertedAccount.error || !upsertedAccount.data) {
         throw new Error(upsertedAccount.error?.message || 'Failed to persist account profile.');
      }

      const uniqueTeamIds = Array.from(new Set(teamIds.filter(Boolean)));
      if (uniqueTeamIds.length > 0) {
         const insertTeams = await adminSupabase.from('team_account').upsert(
            uniqueTeamIds.map((teamId) => ({
               team_id: teamId,
               account_id: userId,
            })),
            { onConflict: 'team_id,account_id', ignoreDuplicates: true },
         );

         if (insertTeams.error) {
            throw new Error(insertTeams.error.message);
         }
      }

      revalidatePath('/admin');
      revalidatePath('/admin/accounts');
      revalidatePath('/admin/roles');
      revalidatePath('/admin/teams');

      return {
         account: upsertedAccount.data,
      };
   });

   return result;
};
