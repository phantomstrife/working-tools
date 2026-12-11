import { NextResponse } from 'next/server';

import { buildLuckyDrawBackgroundPrefix, getStorageService } from '@admin-web/adapters/storage';
import { useServicesUserRead } from '@admin-web/services/user/read/server';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(request: Request) {
   try {
      const { searchParams } = new URL(request.url);
      const companyId = (searchParams.get('companyId') ?? '').trim();
      const key = (searchParams.get('key') ?? '').trim();

      if (!companyId || !key || !UUID_REGEX.test(companyId)) {
         return new NextResponse('Missing parameters', { status: 400 });
      }

      const serviceUserRead = await useServicesUserRead();

      if (serviceUserRead.error) {
         return new NextResponse('Unauthorized', { status: 401 });
      }

      const { role, companyId: userCompanyId } = serviceUserRead.data;
      const hasCompanyAccess = role === 'SUPER_ADMIN' || userCompanyId === companyId;

      if (!hasCompanyAccess) {
         return new NextResponse('Forbidden', { status: 403 });
      }

      const allowedPrefix = buildLuckyDrawBackgroundPrefix(companyId);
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
