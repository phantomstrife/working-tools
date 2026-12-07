'use server';

import { revalidatePath } from 'next/cache';

import { broadcastWorkflowEvent } from '@admin-web/adapters/realtime';
import { getServerClient } from '@admin-web/adapters/supabase/server';
import { getCurrentAccount } from '@admin-web/services/account/current';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

export const useServicesKanbanTransitionSave: Types.Service = async (request) => {
   const {
      id,
      teamId,
      fromColumnId,
      toColumnId,
      allowedRoles,
      requiredFields,
      popupPromptI18n,
      isActive,
   } = request;

   const result = await trycatchAsync(async () => {
      const caller = await getCurrentAccount();

      if (caller.error) {
         throw new Error('services.account.unauthenticated');
      }

      if (teamId === null) {
         if (!caller.data.isSuperAdmin) {
            throw new Error('services.account.access_denied');
         }
      } else {
         const canManageTeam =
            caller.data.isSuperAdmin ||
            (caller.data.permissions.canManageWorkflow && caller.data.teamIds.includes(teamId));
         if (!canManageTeam) {
            throw new Error('services.account.access_denied');
         }
      }

      if (!fromColumnId || !toColumnId || fromColumnId === toColumnId) {
         throw new Error('services.kanban.same_column_forbidden');
      }

      const uniqueRoles = Array.from(new Set(allowedRoles));
      if (uniqueRoles.length === 0) {
         throw new Error('features.admin.kanban.transitions_panel.validation.roles_required');
      }

      const uniqueRequiredFields = Array.from(new Set(requiredFields));
      const cleanPrompt =
         uniqueRequiredFields.length > 0 &&
         popupPromptI18n &&
         (popupPromptI18n.en.trim() || popupPromptI18n.vi.trim())
            ? {
                 en: popupPromptI18n.en.trim(),
                 vi: popupPromptI18n.vi.trim(),
              }
            : null;

      const payload = {
         team_id: teamId,
         from_column_id: fromColumnId,
         to_column_id: toColumnId,
         allowed_roles: uniqueRoles,
         required_fields: uniqueRequiredFields,
         popup_prompt_i18n: cleanPrompt,
         is_active: isActive,
      };

      const supabase = await getServerClient();

      const query = id
         ? await supabase.from('kanban_transition').update(payload).eq('id', id).select('*').single()
         : await supabase.from('kanban_transition').insert(payload).select('*').single();

      if (query.error || !query.data) {
         if (query.error?.code === '23505') {
            throw new Error('services.kanban.transition_duplicate');
         }
         throw new Error(query.error?.message || 'Failed to save transition rule.');
      }

      revalidatePath('/admin');
      revalidatePath('/admin/kanban');
      revalidatePath('/leader/workflow');
      revalidatePath('/leader/kanban');
      revalidatePath('/member/kanban');
      if (teamId) {
         revalidatePath(`/admin/teams/${teamId}/workflow`);
         await broadcastWorkflowEvent({
            teamId,
            event: 'workflow_sync',
            payload: {
               teamId,
               actorId: caller.data.account.id,
            },
         });
      }

      return {
         transition: query.data,
      };
   });

   return result;
};
