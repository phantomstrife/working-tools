'use server';

import { revalidatePath } from 'next/cache';

import { getServerClient } from '@admin-web/adapters/supabase/server';
import { SNAKE_CASE_REGEX } from '@admin-web/constants/marketing-workflow';
import { getCurrentAccount } from '@admin-web/services/account/current';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

export const useServicesMasterOptionSave: Types.Service = async (request) => {
   const { id, category, code, labelI18n, color, orderIndex, isActive } = request;

   const result = await trycatchAsync(async () => {
      const caller = await getCurrentAccount();

      if (caller.error || !caller.data.isSuperAdmin) {
         throw new Error('services.account.access_denied');
      }

      const normalizedCode = code.trim().toLowerCase();
      if (!SNAKE_CASE_REGEX.test(normalizedCode)) {
         throw new Error('features.admin.master_options.validation.code_invalid');
      }

      const payload = {
         category,
         code: normalizedCode,
         label_i18n: {
            en: labelI18n.en.trim(),
            vi: labelI18n.vi.trim(),
         },
         color: color?.trim() || null,
         order_index: Number.isFinite(orderIndex) ? orderIndex : 0,
         is_active: isActive,
      };

      const supabase = await getServerClient();

      const query = id
         ? await supabase.from('master_option').update(payload).eq('id', id).select('*').single()
         : await supabase.from('master_option').insert(payload).select('*').single();

      if (query.error || !query.data) {
         if (query.error?.code === '23505') {
            throw new Error('services.master_option.code_taken');
         }
         throw new Error(query.error?.message || 'Failed to save master option.');
      }

      revalidatePath('/admin');
      revalidatePath('/admin/master-options');

      return {
         option: query.data,
      };
   });

   return result;
};
