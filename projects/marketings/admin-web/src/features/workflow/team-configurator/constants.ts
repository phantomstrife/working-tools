import { z } from 'zod';

export const SAVE_TEAM_OVERRIDE_MODAL_ID = 'workflow-save-team-override-modal';
export const DELETE_TEAM_OVERRIDE_MODAL_ID = 'workflow-delete-team-override-modal';

export const teamTransitionSchema = z
   .object({
      fromColumnId: z.string().min(1, 'features.admin.kanban.transitions_panel.validation.columns_required'),
      toColumnId: z.string().min(1, 'features.admin.kanban.transitions_panel.validation.columns_required'),
      allowedRoles: z
         .array(z.string().trim().min(1))
         .min(1, 'features.admin.kanban.transitions_panel.validation.roles_required'),
      requiredFields: z.array(z.enum(['attachment', 'notes', 'air_date', 'checklist_complete', 'reviewer'])),
      promptEn: z.string(),
      promptVi: z.string(),
      isActive: z.boolean(),
   })
   .refine((values) => !values.fromColumnId || !values.toColumnId || values.fromColumnId !== values.toColumnId, {
      message: 'features.admin.kanban.transitions_panel.validation.distinct_columns',
      path: ['toColumnId'],
   });
