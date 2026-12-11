'use server';

import { buildInvitationManifestKey, getStorageService } from '@admin-web/adapters/storage';
import { verifyInvitationCompanyAccess } from '@admin-web/services/invitation-template/verify-company-access';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

interface ManifestPayload {
   templates?: Types.TemplateSummary[];
}

export const useServicesInvitationTemplateList: Types.Service = async (request) => {
   return trycatchAsync(async () => {
      const access = await verifyInvitationCompanyAccess({ companyId: request.companyId });

      if (access.error) {
         throw new Error(access.message);
      }

      const storage = getStorageService();
      const manifestKey = buildInvitationManifestKey(access.data.companyId);
      const downloaded = await storage.downloadObject({ key: manifestKey });

      if (!downloaded) {
         return {
            provider: storage.provider,
            templates: [],
         };
      }

      const parsed = JSON.parse(downloaded.body.toString('utf8')) as ManifestPayload;
      const templates = Array.isArray(parsed.templates) ? parsed.templates : [];

      templates.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

      return {
         provider: storage.provider,
         templates,
      };
   });
};
