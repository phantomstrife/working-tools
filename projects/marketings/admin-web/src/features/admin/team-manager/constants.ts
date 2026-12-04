import { z } from 'zod';

import { SLUG_REGEX } from '@admin-web/constants/marketing-workflow';

export const SAVE_TEAM_MODAL_ID = 'admin-save-team-modal';
export const ROSTER_MODAL_ID = 'admin-team-roster-modal';

export const teamSchema = z.object({
   name: z.string().trim().min(2, 'features.admin.teams.validation.name_min'),
   slug: z
      .string()
      .trim()
      .min(2, 'features.admin.teams.validation.slug_invalid')
      .regex(SLUG_REGEX, 'features.admin.teams.validation.slug_invalid'),
   description: z.string().optional(),
   isActive: z.boolean(),
});
