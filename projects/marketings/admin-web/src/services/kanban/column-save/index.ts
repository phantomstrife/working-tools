'use server';

import { revalidatePath } from 'next/cache';

import { getServerClient } from '@admin-web/adapters/supabase/server';
import { SNAKE_CASE_REGEX } from '@admin-web/constants/marketing-workflow';
import { getCurrentAccount } from '@admin-web/services/account/current';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

export const useServicesKanbanColumnSave: Types.Service = async (request) => {
   const { id, slug, labelI18n, color, defaultOrderIndex, isSubmitColumn, isTerminal, isActive } = request;

   const result = await trycatchAsync(async () => {
      const caller = await getCurrentAccount();

      if (caller.error || !caller.data.isSuperAdmin) {
         throw new Error('services.account.access_denied');
      }

      const normalizedSlug = slug.trim().toLowerCase();
      if (!SNAKE_CASE_REGEX.test(normalizedSlug)) {
         throw new Error('features.admin.kanban.columns_panel.validation.slug_invalid');
      }

      const payload = {
         slug: normalizedSlug,
         label_i18n: {
            en: labelI18n.en.trim(),
            vi: labelI18n.vi.trim(),
         },
         color: color.trim() || '#64748b',
         default_order_index: Number.isFinite(defaultOrderIndex) ? defaultOrderIndex : 0,
         is_submit_column: isSubmitColumn,
         is_terminal: isTerminal,
         is_active: isActive,
      };

      const supabase = await getServerClient();

      const query = id
         ? await supabase.from('kanban_column').update(payload).eq('id', id).select('*').single()
         : await supabase.from('kanban_column').insert(payload).select('*').single();

      if (query.error || !query.data) {
         if (query.error?.code === '23505') {
            throw new Error('services.kanban.slug_taken');
         }
         throw new Error(query.error?.message || 'Failed to save global column.');
      }

      revalidatePath('/admin');
      revalidatePath('/admin/kanban');
      revalidatePath('/leader/workflow');

      return {
         column: query.data,
      };
   });

   return result;
};
