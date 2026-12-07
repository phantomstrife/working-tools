import { z } from 'zod';

export const CREATE_ACCOUNT_MODAL_ID = 'admin-create-account-modal';
export const EDIT_ACCOUNT_MODAL_ID = 'admin-edit-account-modal';

export const createAccountSchema = z
   .object({
      mode: z.enum(['create_password', 'invite_email']),
      email: z.email('features.admin.accounts.validation.email_invalid').trim(),
      password: z.string().optional(),
      fullName: z.string().trim().min(2, 'features.admin.accounts.validation.full_name_min'),
      roleCode: z.string().trim().min(1, 'features.admin.accounts.validation.role_required'),
   })
   .superRefine((values, ctx) => {
      if (values.mode === 'create_password' && (!values.password || values.password.length < 6)) {
         ctx.addIssue({
            code: 'custom',
            path: ['password'],
            message: 'features.admin.accounts.validation.password_min',
         });
      }
   });

export const editAccountSchema = z.object({
   fullName: z.string().trim().min(2, 'features.admin.accounts.validation.full_name_min'),
   roleCode: z.string().trim().min(1, 'features.admin.accounts.validation.role_required'),
   isActive: z.boolean(),
});
