import { NextResponse } from 'next/server';

import { useServicesTaskAttachmentSignDownload } from '@admin-web/services/task-attachment/sign-download';
import { corsJson, corsPreflight, resolveErrorStatus } from '@admin-web/utilities/http';

export const runtime = 'nodejs';

export async function OPTIONS() {
   return corsPreflight();
}

export async function GET(
   request: AdminWeb.Router.Proxy_Request,
   context: { params: Promise<{ attachmentId: string }> },
) {
   const { attachmentId } = await context.params;
   const format = request.nextUrl.searchParams.get('format');

   const signed = await useServicesTaskAttachmentSignDownload({ attachmentId });

   if (signed.error) {
      return corsJson(
         {
            error: true,
            message: signed.message,
         },
         resolveErrorStatus(signed.message),
      );
   }

   if (format === 'json') {
      return corsJson({
         error: false,
         data: signed.data,
      });
   }

   return NextResponse.redirect(signed.data.url, 302);
}
