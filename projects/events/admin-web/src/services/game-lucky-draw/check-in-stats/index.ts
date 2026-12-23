'use client';

import { supabase } from '@admin-web/adapters/supabase/browser';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

export const useServicesGameLuckyDrawCheckInStats: Types.Service = async (request) => {
   const { gameId } = request;

   const result = await trycatchAsync(async () => {
      const stats = await supabase.rpc('get_lucky_draw_check_in_stats', {
         p_game_id: gameId,
      });

      if (stats.error) {
         throw new Error(stats.error.message);
      }

      const row = Array.isArray(stats.data) ? stats.data[0] : stats.data;

      return {
         total: Number(row?.total ?? 0),
         checkedIn: Number(row?.checked_in ?? 0),
      };
   });

   return result;
};
