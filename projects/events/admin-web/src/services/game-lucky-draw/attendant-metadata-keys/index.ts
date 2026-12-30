'use client';

import { supabase } from '@admin-web/adapters/supabase/browser';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

const PAGE_SIZE = 1000;
const INTERNAL_METADATA_KEYS = new Set(['is_absent_forfeited']);

interface MetadataOnlyRow {
   custom_metadata: AdminWeb.Database.GameLuckyDrawAttendant['custom_metadata'];
}

export const useServicesGameLuckyDrawAttendantMetadataKeys: Types.Service = async (request) => {
   const { gameId, signal } = request;

   return trycatchAsync(async () => {
      if (!gameId) {
         return {
            metadataKeys: [],
            rowsWithMetadataCount: 0,
         };
      }

      const seenKeys = new Set<string>();
      const orderedKeys: string[] = [];
      let rowsWithMetadataCount = 0;
      let offset = 0;

      while (true) {
         if (signal?.aborted) {
            throw new Error('AbortError');
         }

         let builder = supabase
            .from('lucky_draw_attendants')
            .select('custom_metadata')
            .eq('game_id', gameId)
            .not('custom_metadata', 'is', null);

         if (signal) {
            builder = builder.abortSignal(signal);
         }

         const query = await builder
            .order('id', { ascending: true })
            .range(offset, offset + PAGE_SIZE - 1)
            .returns<MetadataOnlyRow[]>();

         if (query.error) {
            throw new Error(query.error.message);
         }

         const rows = query.data ?? [];

         for (const row of rows) {
            const meta = row.custom_metadata;
            if (typeof meta !== 'object' || meta === null || Array.isArray(meta)) {
               continue;
            }

            let rowHasUserMeta = false;

            for (const rawKey of Object.keys(meta)) {
               const trimmed = rawKey.trim();
               if (!trimmed || INTERNAL_METADATA_KEYS.has(trimmed)) {
                  continue;
               }

               rowHasUserMeta = true;

               if (!seenKeys.has(trimmed)) {
                  seenKeys.add(trimmed);
                  orderedKeys.push(trimmed);
               }
            }

            if (rowHasUserMeta) {
               rowsWithMetadataCount += 1;
            }
         }

         if (rows.length < PAGE_SIZE) {
            break;
         }

         offset += PAGE_SIZE;
      }

      return {
         metadataKeys: orderedKeys,
         rowsWithMetadataCount,
      };
   });
};
