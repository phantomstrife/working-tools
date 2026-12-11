import { NextResponse } from 'next/server';

import { buildInvitationCompanyPrefix, getStorageService } from '@admin-web/adapters/storage';
import { verifyInvitationCompanyAccess } from '@admin-web/services/invitation-template/verify-company-access';

export async function GET(request: Request) {
   try {
      const { searchParams } = new URL(request.url);
      const companyId = (searchParams.get('companyId') ?? '').trim();
      const key = (searchParams.get('key') ?? '').trim();

      if (!companyId || !key) {
         return new NextResponse('Missing parameters', { status: 400 });
      }

      const access = await verifyInvitationCompanyAccess({ companyId });

      if (access.error) {
         return new NextResponse('Forbidden', { status: 403 });
      }

      const allowedPrefix = buildInvitationCompanyPrefix(access.data.companyId);
      if (!key.startsWith(allowedPrefix) || key.includes('..') || key.toLowerCase().endsWith('.json')) {
         return new NextResponse('Invalid asset key', { status: 400 });
      }

      const storage = getStorageService();
      const downloaded = await storage.downloadObject({ key });

      if (!downloaded) {
         return new NextResponse('Not found', { status: 404 });
      }

      return new NextResponse(new Uint8Array(downloaded.body), {
         status: 200,
         headers: {
            'Content-Type': downloaded.contentType,
            'Cache-Control': 'private, max-age=86400, immutable',
         },
      });
   } catch {
      return new NextResponse('Failed to load asset', { status: 500 });
   }
}
