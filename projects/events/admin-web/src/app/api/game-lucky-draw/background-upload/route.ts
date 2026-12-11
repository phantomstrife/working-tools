import { NextResponse } from 'next/server';

import {
   ALLOWED_IMAGE_MIME_TYPES,
   buildLuckyDrawBackgroundStorageKey,
   getStorageService,
   STORAGE_LIMITS,
} from '@admin-web/adapters/storage';
import { verifyInvitationCompanyAccess } from '@admin-web/services/invitation-template/verify-company-access';

export async function POST(request: Request) {
   try {
      const formData = await request.formData();
      const rawCompanyId = formData.get('companyId');
      const file = formData.get('file');

      const companyId = typeof rawCompanyId === 'string' ? rawCompanyId.trim() : '';

      if (!companyId || !(file instanceof File)) {
         return NextResponse.json(
            {
               error: true,
               message: 'services.invitation_template.invalid_upload',
            },
            { status: 400 },
         );
      }

      const access = await verifyInvitationCompanyAccess({ companyId });

      if (access.error) {
         return NextResponse.json(
            {
               error: true,
               message: access.message,
            },
            { status: 403 },
         );
      }

      const contentType = (file.type || '').trim().toLowerCase();
      if (!ALLOWED_IMAGE_MIME_TYPES.includes(contentType)) {
         return NextResponse.json(
            {
               error: true,
               message: 'services.invitation_template.unsupported_image_type',
            },
            { status: 400 },
         );
      }

      if (file.size <= 0 || file.size > STORAGE_LIMITS.INVITATION_ASSET_MAX_BYTES) {
         return NextResponse.json(
            {
               error: true,
               message: 'services.invitation_template.image_too_large',
            },
            { status: 400 },
         );
      }

      const key = buildLuckyDrawBackgroundStorageKey({
         companyId: access.data.companyId,
         fileName: file.name || 'background.png',
      });

      const storage = getStorageService();
      const buffer = Buffer.from(await file.arrayBuffer());

      const uploaded = await storage.uploadObject({
         key,
         body: buffer,
         contentType,
         cacheControl: '86400',
         upsert: true,
      });

      const assetUrl = `/api/game-lucky-draw/background-asset?companyId=${encodeURIComponent(access.data.companyId)}&key=${encodeURIComponent(uploaded.key)}`;

      return NextResponse.json({
         error: false,
         data: {
            key: uploaded.key,
            provider: uploaded.provider,
            url: assetUrl,
         },
      });
   } catch (error) {
      const message = error instanceof Error ? error.message : 'services.invitation_template.upload_failed';

      return NextResponse.json(
         {
            error: true,
            message,
         },
         { status: 500 },
      );
   }
}
