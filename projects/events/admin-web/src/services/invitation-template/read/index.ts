'use server';

import { buildInvitationTemplateItemKey, getStorageService } from '@admin-web/adapters/storage';
import { verifyInvitationCompanyAccess } from '@admin-web/services/invitation-template/verify-company-access';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

const SAFE_ID_REGEX = /^[a-zA-Z0-9_-]{4,64}$/;

export const useServicesInvitationTemplateRead: Types.Service = async (request) => {
   return trycatchAsync(async () => {
      const access = await verifyInvitationCompanyAccess({ companyId: request.companyId });

      if (access.error) {
         throw new Error(access.message);
      }

      const templateId = request.templateId.trim();
      if (!SAFE_ID_REGEX.test(templateId)) {
         throw new Error('services.invitation_template.not_found');
      }

      const storage = getStorageService();
      const itemKey = buildInvitationTemplateItemKey(access.data.companyId, templateId);
      const downloaded = await storage.downloadObject({ key: itemKey });

      if (!downloaded) {
         throw new Error('services.invitation_template.not_found');
      }

      const template = JSON.parse(downloaded.body.toString('utf8')) as Types.TemplateDocument;

      return {
         template,
      };
   });
};
