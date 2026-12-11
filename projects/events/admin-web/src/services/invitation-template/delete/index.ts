'use server';

import {
   buildInvitationManifestKey,
   buildInvitationTemplateItemKey,
   getStorageService,
} from '@admin-web/adapters/storage';
import { verifyInvitationCompanyAccess } from '@admin-web/services/invitation-template/verify-company-access';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

const SAFE_ID_REGEX = /^[a-zA-Z0-9_-]{4,64}$/;

export const useServicesInvitationTemplateDelete: Types.Service = async (request) => {
   return trycatchAsync(async () => {
      const access = await verifyInvitationCompanyAccess({ companyId: request.companyId });

      if (access.error) {
         throw new Error(access.message);
      }

      const { companyId } = access.data;
      const templateId = request.templateId.trim();

      if (!SAFE_ID_REGEX.test(templateId)) {
         throw new Error('services.invitation_template.not_found');
      }

      const storage = getStorageService();
      const manifestKey = buildInvitationManifestKey(companyId);
      const itemKey = buildInvitationTemplateItemKey(companyId, templateId);

      const existingManifestFile = await storage.downloadObject({ key: manifestKey });
      const existingSummaries = existingManifestFile
         ? ((
              JSON.parse(existingManifestFile.body.toString('utf8')) as {
                 templates?: AdminWeb.Features.InvitationTemplate.TemplateSummary[];
              }
           ).templates ?? [])
         : [];

      const targetSummary = existingSummaries.find((item) => item.id === templateId) ?? null;
      const nextSummaries = existingSummaries.filter((item) => item.id !== templateId);

      await storage.uploadObject({
         key: manifestKey,
         body: Buffer.from(JSON.stringify({ templates: nextSummaries }, null, 3), 'utf8'),
         contentType: 'application/json',
         cacheControl: 'no-cache',
         upsert: true,
      });

      await storage.deleteObject({ key: itemKey }).catch(() => undefined);

      if (targetSummary?.thumbnailKey) {
         await storage.deleteObject({ key: targetSummary.thumbnailKey }).catch(() => undefined);
      }

      return {
         deletedId: templateId,
      };
   });
};
