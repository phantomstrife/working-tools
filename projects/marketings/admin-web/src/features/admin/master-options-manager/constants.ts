import { z } from 'zod';

import { SNAKE_CASE_REGEX } from '@admin-web/constants/marketing-workflow';

export const SAVE_OPTION_MODAL_ID = 'admin-save-master-option-modal';
export const DELETE_OPTION_MODAL_ID = 'admin-delete-master-option-modal';

export const masterOptionSchema = z.object({
   code: z
      .string()
      .trim()
      .min(2, 'features.admin.master_options.validation.code_invalid')
      .regex(SNAKE_CASE_REGEX, 'features.admin.master_options.validation.code_invalid'),
   labelEn: z.string().trim().min(1, 'features.admin.master_options.validation.label_en_min'),
   labelVi: z.string().trim().min(1, 'features.admin.master_options.validation.label_vi_min'),
   color: z.string().trim(),
   orderIndex: z.number(),
   isActive: z.boolean(),
});
