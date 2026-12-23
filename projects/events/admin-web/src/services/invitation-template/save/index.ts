'use server';

import crypto from 'crypto';

import {
   buildInvitationCompanyPrefix,
   buildInvitationManifestKey,
   buildInvitationTemplateItemKey,
   getStorageService,
} from '@admin-web/adapters/storage';
import { verifyInvitationCompanyAccess } from '@admin-web/services/invitation-template/verify-company-access';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

const SAFE_ID_REGEX = /^[a-zA-Z0-9_-]{4,64}$/;

const assertCompanyAssetKey = (key: string | null | undefined, companyPrefix: string): string | null => {
   if (!key) {
      return null;
   }

   const trimmed = key.trim();
   if (!trimmed) {
      return null;
   }

   if (!trimmed.startsWith(companyPrefix) || trimmed.includes('..')) {
      throw new Error('services.invitation_template.invalid_asset_key');
   }

   return trimmed;
};

export const useServicesInvitationTemplateSave: Types.Service = async (request) => {
   return trycatchAsync(async () => {
      const access = await verifyInvitationCompanyAccess({ companyId: request.companyId });

      if (access.error) {
         throw new Error(access.message);
      }

      const { companyId } = access.data;
      const companyPrefix = buildInvitationCompanyPrefix(companyId);
      const trimmedName = request.template.name.trim();

      if (!trimmedName) {
         throw new Error('services.invitation_template.missing_name');
      }

      const width = Math.round(Number(request.template.width));
      const height = Math.round(Number(request.template.height));

      if (!Number.isFinite(width) || !Number.isFinite(height) || width < 200 || width > 8000 || height < 200 || height > 8000) {
         throw new Error('services.invitation_template.invalid_dimensions');
      }

      const candidateId = request.template.id?.trim() ?? '';
      const templateId = candidateId && SAFE_ID_REGEX.test(candidateId) ? candidateId : crypto.randomUUID();

      const backgroundImageKey = assertCompanyAssetKey(request.template.backgroundImageKey, companyPrefix);
      const thumbnailKey = assertCompanyAssetKey(request.template.thumbnailKey, companyPrefix);

      const sanitizedLayers = request.template.layers.map((layer) => {
         if (layer.kind === 'image') {
            const validKey = assertCompanyAssetKey(layer.storageKey, companyPrefix);
            if (!validKey) {
               throw new Error('services.invitation_template.invalid_asset_key');
            }

            return {
               ...layer,
               storageKey: validKey,
            };
         }

         if (layer.kind === 'qr') {
            const clampedSize = Math.max(40, Math.min(8000, Math.round(Number(layer.width) || 280)));

            return {
               ...layer,
               x: Math.round(Number(layer.x) || 0),
               y: Math.round(Number(layer.y) || 0),
               width: clampedSize,
               height: clampedSize,
               foregroundColor: layer.foregroundColor || '#0f172a',
               backgroundColor: layer.backgroundColor || '#ffffff',
               backgroundOpacity: Math.max(0, Math.min(1, Number(layer.backgroundOpacity ?? 1))),
               padding: Math.max(0, Math.min(400, Math.round(Number(layer.padding) || 0))),
               borderRadius: Math.max(0, Math.min(1000, Math.round(Number(layer.borderRadius) || 0))),
               showTicketCode: Boolean(layer.showTicketCode),
               ticketFontSize: Math.max(10, Math.min(300, Math.round(Number(layer.ticketFontSize) || 28))),
               opacity: Math.max(0.05, Math.min(1, Number(layer.opacity ?? 1))),
               visible: Boolean(layer.visible),
               locked: Boolean(layer.locked),
            };
         }

         return layer;
      });

      const storage = getStorageService();
      const manifestKey = buildInvitationManifestKey(companyId);
      const itemKey = buildInvitationTemplateItemKey(companyId, templateId);

      const existingManifestFile = await storage.downloadObject({ key: manifestKey });
      const existingSummaries: Types.TemplateSummary[] = existingManifestFile
         ? ((JSON.parse(existingManifestFile.body.toString('utf8')) as { templates?: Types.TemplateSummary[] })
              .templates ?? [])
         : [];

      const existingSummary = existingSummaries.find((item) => item.id === templateId) ?? null;
      const nowIso = new Date().toISOString();
      const createdAt = existingSummary?.createdAt ?? nowIso;

      const document: Types.TemplateDocument = {
         id: templateId,
         companyId,
         name: trimmedName,
         width,
         height,
         backgroundColor: request.template.backgroundColor || '#ffffff',
         backgroundImageKey,
         backgroundFit: request.template.backgroundFit === 'contain' ? 'contain' : 'cover',
         layers: sanitizedLayers,
         thumbnailKey,
         createdAt,
         updatedAt: nowIso,
      };

      const summary: Types.TemplateSummary = {
         id: templateId,
         name: trimmedName,
         width,
         height,
         thumbnailKey,
         layerCount: sanitizedLayers.length,
         createdAt,
         updatedAt: nowIso,
      };

      await storage.uploadObject({
         key: itemKey,
         body: Buffer.from(JSON.stringify(document, null, 3), 'utf8'),
         contentType: 'application/json',
         cacheControl: 'no-cache',
         upsert: true,
      });

      const nextSummaries = [summary, ...existingSummaries.filter((item) => item.id !== templateId)];

      await storage.uploadObject({
         key: manifestKey,
         body: Buffer.from(JSON.stringify({ templates: nextSummaries }, null, 3), 'utf8'),
         contentType: 'application/json',
         cacheControl: 'no-cache',
         upsert: true,
      });

      if (existingSummary?.thumbnailKey && existingSummary.thumbnailKey !== thumbnailKey) {
         await storage.deleteObject({ key: existingSummary.thumbnailKey }).catch(() => undefined);
      }

      return {
         template: document,
         summary,
      };
   });
};
