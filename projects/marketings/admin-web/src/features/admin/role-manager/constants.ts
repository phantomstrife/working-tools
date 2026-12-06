import { z } from 'zod';

import { SNAKE_CASE_REGEX } from '@admin-web/constants/marketing-workflow';

export const SAVE_ROLE_MODAL_ID = 'admin-role-save-modal';
export const DELETE_ROLE_MODAL_ID = 'admin-role-delete-modal';

export const schema = z.object({
   code: z
      .string()
      .trim()
      .toLowerCase()
      .regex(SNAKE_CASE_REGEX, 'features.admin.roles.validation.code_invalid'),
   labelEn: z.string().trim().min(1, 'features.admin.roles.validation.label_required'),
   labelVi: z.string().trim().min(1, 'features.admin.roles.validation.label_required'),
   description: z.string().max(500),
   color: z.string().min(4),
   baseRole: z.enum(['leader', 'member']),
   canViewTeamTasks: z.boolean(),
   canManageTeamTasks: z.boolean(),
   canAccessStickyNotes: z.boolean(),
   canManageWorkflow: z.boolean(),
   isActive: z.boolean(),
});

export const ROLE_PRESETS = [
   {
      key: 'qa',
      code: 'qa',
      labelEn: 'QA / Quality Control',
      labelVi: 'Kiểm duyệt chất lượng (QA)',
      color: '#7c3aed',
      baseRole: 'member' as const,
      canViewTeamTasks: true,
      canManageTeamTasks: false,
      canAccessStickyNotes: false,
      canManageWorkflow: false,
   },
   {
      key: 'reviewer',
      code: 'reviewer',
      labelEn: 'Content Reviewer',
      labelVi: 'Người duyệt nội dung',
      color: '#0092b8',
      baseRole: 'member' as const,
      canViewTeamTasks: true,
      canManageTeamTasks: false,
      canAccessStickyNotes: false,
      canManageWorkflow: false,
   },
   {
      key: 'manager',
      code: 'manager',
      labelEn: 'Account Manager',
      labelVi: 'Quản lý chiến dịch (Manager)',
      color: '#d97706',
      baseRole: 'leader' as const,
      canViewTeamTasks: true,
      canManageTeamTasks: true,
      canAccessStickyNotes: true,
      canManageWorkflow: true,
   },
] as const;
