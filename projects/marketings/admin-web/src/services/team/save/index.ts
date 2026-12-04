'use server';

import { revalidatePath } from 'next/cache';

import { getServerClient } from '@admin-web/adapters/supabase/server';
import { SLUG_REGEX } from '@admin-web/constants/marketing-workflow';
import { getCurrentAccount } from '@admin-web/services/account/current';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

export const useServicesTeamSave: Types.Service = async (request) => {
   const { id, name, slug, description, isActive } = request;

   const result = await trycatchAsync(async () => {
      const caller = await getCurrentAccount();

      if (caller.error || !caller.data.isSuperAdmin) {
         throw new Error('services.account.access_denied');
      }

      const normalizedName = name.trim();
      const normalizedSlug = slug.trim().toLowerCase();

      if (!SLUG_REGEX.test(normalizedSlug)) {
         throw new Error('features.admin.teams.validation.slug_invalid');
      }

      const supabase = await getServerClient();

      const payload = {
         name: normalizedName,
         slug: normalizedSlug,
         description: description?.trim() || null,
         is_active: isActive,
      };

      const query = id
         ? await supabase.from('team').update(payload).eq('id', id).select('*').single()
         : await supabase.from('team').insert(payload).select('*').single();

      if (query.error || !query.data) {
         if (query.error?.code === '23505') {
            throw new Error('services.team.slug_taken');
         }
         throw new Error(query.error?.message || 'services.team.not_found');
      }

      revalidatePath('/admin');
      revalidatePath('/admin/teams');
      revalidatePath('/admin/accounts');
      revalidatePath('/leader/workflow');

      return {
         team: query.data,
      };
   });

   return result;
};
