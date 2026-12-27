import { NextResponse } from 'next/server';

import { useServicesGameLuckyDrawAttendantsExportCsv } from '@admin-web/services/game-lucky-draw/attendants-export-csv';
import { resolveErrorStatus } from '@admin-web/utilities/http';

import type { AttendantExportColumnKey } from '@admin-web/services/game-lucky-draw/attendants-export-csv/type';

const buildCsvResponse = (csvContent: string, fileName: string, totalCount: number) => {
   return new NextResponse(csvContent, {
      status: 200,
      headers: {
         'Content-Type': 'text/csv; charset=utf-8',
         'Content-Disposition': `attachment; filename="${fileName}"`,
         'Cache-Control': 'no-store',
         'X-Total-Count': String(totalCount),
         'X-Export-Filename': fileName,
      },
   });
};

export async function GET(request: Request) {
   const { searchParams } = new URL(request.url);
   const gameId = searchParams.get('gameId') ?? '';

   if (!gameId) {
      return NextResponse.json(
         {
            error: true,
            message: 'Missing required query parameter: gameId.',
         },
         { status: 400 },
      );
   }

   const result = await useServicesGameLuckyDrawAttendantsExportCsv({ gameId });

   if (result.error) {
      return NextResponse.json(
         {
            error: true,
            message: result.message,
         },
         { status: resolveErrorStatus(result.message) },
      );
   }

   return buildCsvResponse(result.data.csvContent, result.data.fileName, result.data.totalCount);
}

export async function POST(request: Request) {
   const body = (await request.json().catch(() => null)) as {
      gameId?: string;
      columns?: AttendantExportColumnKey[];
      metadataKeys?: string[];
   } | null;

   const gameId = body?.gameId?.trim() ?? '';

   if (!gameId) {
      return NextResponse.json(
         {
            error: true,
            message: 'Missing required field: gameId.',
         },
         { status: 400 },
      );
   }

   const result = await useServicesGameLuckyDrawAttendantsExportCsv({
      gameId,
      columns: Array.isArray(body?.columns) ? body.columns : undefined,
      metadataKeys: Array.isArray(body?.metadataKeys) ? body.metadataKeys : undefined,
   });

   if (result.error) {
      return NextResponse.json(
         {
            error: true,
            message: result.message,
         },
         { status: resolveErrorStatus(result.message) },
      );
   }

   return buildCsvResponse(result.data.csvContent, result.data.fileName, result.data.totalCount);
}
