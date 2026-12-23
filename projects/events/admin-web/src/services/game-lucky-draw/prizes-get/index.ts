'use server';

import { getServerClient } from '@admin-web/adapters/supabase/server';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

const PRIZE_COLUMNS = [
   'id',
   'game_id',
   'name',
   'description',
   'image_url',
   'tier_order',
   'total_quantity',
   'remaining_quantity',
   'designated_attendant_ids',
   'created_at',
   'updated_at',
   //
].join(', ');

export const useServicesGameLuckyDrawPrizesGet: Types.Service = async (request) => {
   const { id } = request;

   const result = await trycatchAsync(async () => {
      const supabase = await getServerClient();
      const prizes = await supabase
         .from('lucky_draw_prizes')
         .select(PRIZE_COLUMNS)
         .eq('game_id', id)
         .returns<Types.GameLuckyDrawPrize[]>();

      if (!prizes.data) {
         throw new Error('services.game_lucky_draw.prize.not_found');
      }

      return {
         prizes: prizes.data,
      };
   });

   return result;
};
