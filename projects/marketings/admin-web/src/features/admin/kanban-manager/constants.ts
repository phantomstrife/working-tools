import { z } from 'zod';

import { SNAKE_CASE_REGEX } from '@admin-web/constants/marketing-workflow';

export const SAVE_COLUMN_MODAL_ID = 'admin-save-kanban-column-modal';
export const DELETE_COLUMN_MODAL_ID = 'admin-delete-kanban-column-modal';
export const SAVE_TRANSITION_MODAL_ID = 'admin-save-kanban-transition-modal';
export const DELETE_TRANSITION_MODAL_ID = 'admin-delete-kanban-transition-modal';

export const kanbanColumnSchema = z.object({
   slug: z
      .string()
      .trim()
      .min(2, 'features.admin.kanban.columns_panel.validation.slug_invalid')
      .regex(SNAKE_CASE_REGEX, 'features.admin.kanban.columns_panel.validation.slug_invalid'),
   labelEn: z.string().trim().min(1, 'features.admin.kanban.columns_panel.validation.label_en_min'),
   labelVi: z.string().trim().min(1, 'features.admin.kanban.columns_panel.validation.label_vi_min'),
   color: z.string().trim(),
   defaultOrderIndex: z.number(),
   isSubmitColumn: z.boolean(),
   isTerminal: z.boolean(),
   isActive: z.boolean(),
});

export const kanbanTransitionSchema = z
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
