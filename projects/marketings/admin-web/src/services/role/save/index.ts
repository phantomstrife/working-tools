'use server';

import { revalidatePath } from 'next/cache';

import { getServerClient } from '@admin-web/adapters/supabase/server';
import { SNAKE_CASE_REGEX } from '@admin-web/constants/marketing-workflow';
import { getCurrentAccount } from '@admin-web/services/account/current';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

export const useServicesRoleSave: Types.Service = async (request) => {
   const result = await trycatchAsync(async () => {
      const caller = await getCurrentAccount();

      if (caller.error || !caller.data.isSuperAdmin) {
         throw new Error('services.account.access_denied');
      }

      const normalizedCode = request.code.trim().toLowerCase();
      if (!SNAKE_CASE_REGEX.test(normalizedCode)) {
         throw new Error('services.role.invalid_code');
      }

      if (!request.id && normalizedCode === 'super_admin') {
         throw new Error('services.role.system_role_protected');
      }

      const enLabel = request.labelI18n.en.trim();
      const viLabel = request.labelI18n.vi.trim();
      if (!enLabel || !viLabel) {
         throw new Error('services.role.labels_required');
      }

      const supabase = await getServerClient();

      if (request.id) {
         const existing = await supabase
            .from('workspace_role')
            .select('id, code, is_system')
            .eq('id', request.id)
            .maybeSingle();

         if (existing.error || !existing.data) {
            throw new Error('services.role.not_found');
         }

         if (existing.data.is_system) {
            throw new Error('services.role.system_role_protected');
         }

         const updated = await supabase
            .from('workspace_role')
            .update({
               code: normalizedCode,
               label_i18n: { en: enLabel, vi: viLabel },
               description: request.description?.trim() || null,
               color: request.color.trim() || '#64748b',
               base_role: request.baseRole,
               can_view_team_tasks: request.canViewTeamTasks || request.canManageTeamTasks,
               can_manage_team_tasks: request.canManageTeamTasks,
               can_access_sticky_notes: request.canAccessStickyNotes,
               can_manage_workflow: request.canManageWorkflow,
               is_active: request.isActive,
               order_index: request.orderIndex ?? 10,
            })
            .eq('id', existing.data.id)
            .select('*')
            .single();

         if (updated.error || !updated.data) {
            if (updated.error?.code === '23505') {
               throw new Error('services.role.code_taken');
            }
            throw new Error(updated.error?.message || 'services.role.save_failed');
         }

         revalidatePath('/admin');
         revalidatePath('/admin/roles');
         revalidatePath('/admin/accounts');
         revalidatePath('/admin/kanban');
         revalidatePath('/leader/workflow');

         return { role: updated.data };
      }

      const maxOrder = await supabase
         .from('workspace_role')
         .select('order_index')
         .order('order_index', { ascending: false })
         .limit(1)
         .maybeSingle();

      const nextOrder =
         request.orderIndex ?? (typeof maxOrder.data?.order_index === 'number' ? maxOrder.data.order_index + 1 : 3);

      const inserted = await supabase
         .from('workspace_role')
         .insert({
            code: normalizedCode,
            label_i18n: { en: enLabel, vi: viLabel },
            description: request.description?.trim() || null,
            color: request.color.trim() || '#64748b',
            base_role: request.baseRole,
            can_view_team_tasks: request.canViewTeamTasks || request.canManageTeamTasks,
            can_manage_team_tasks: request.canManageTeamTasks,
            can_access_sticky_notes: request.canAccessStickyNotes,
            can_manage_workflow: request.canManageWorkflow,
            is_system: false,
            is_active: request.isActive,
            order_index: nextOrder,
         })
         .select('*')
         .single();

      if (inserted.error || !inserted.data) {
         if (inserted.error?.code === '23505') {
            throw new Error('services.role.code_taken');
         }
         throw new Error(inserted.error?.message || 'services.role.save_failed');
      }

      revalidatePath('/admin');
      revalidatePath('/admin/roles');
      revalidatePath('/admin/accounts');
      revalidatePath('/admin/kanban');
      revalidatePath('/leader/workflow');

      return { role: inserted.data };
   });

   return result;
};
