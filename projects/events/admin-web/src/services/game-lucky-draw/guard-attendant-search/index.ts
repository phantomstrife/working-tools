'use client';

import { supabase } from '@admin-web/adapters/supabase/browser';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import { ATTENDANT_COLUMNS, MIN_SEARCH_LENGTH, SEARCH_LIMIT } from './constants';

import type * as Types from './type';

export const useServicesGameLuckyDrawGuardAttendantSearch: Types.Service = async (request) => {
   const { gameId, keyword, allowShort = false, signal } = request;

   const result = await trycatchAsync(async () => {
      const term = keyword.trim().toLowerCase();

      if (!term || (!allowShort && term.length < MIN_SEARCH_LENGTH)) {
         return [];
      }

      let builder = supabase
         .from('lucky_draw_attendants')
         .select(ATTENDANT_COLUMNS)
         .eq('game_id', gameId)
         .ilike('search_text', `%${term}%`)
         .limit(SEARCH_LIMIT);

      if (signal) {
         builder = builder.abortSignal(signal);
      }

      const query = await builder.returns<Types.Attendant[]>();

      if (query.error) {
         throw new Error(query.error.message);
      }

      const rows = [...(query.data ?? [])];
      rows.sort((left, right) => left.full_name.localeCompare(right.full_name, 'vi'));

      return rows;
   });

   return result;
};
