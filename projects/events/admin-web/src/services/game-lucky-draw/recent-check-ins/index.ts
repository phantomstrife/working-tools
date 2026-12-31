'use client';

import { supabase } from '@admin-web/adapters/supabase/browser';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

const DEFAULT_PAGE_SIZE = 50;

export const useServicesGameLuckyDrawRecentCheckIns: Types.Service = async (request) => {
   const { gameId, limit = DEFAULT_PAGE_SIZE, beforeCheckedInAt, beforeId, sinceUpdatedAt } = request;

   const result = await trycatchAsync(async () => {
      const safeLimit = Math.max(1, Math.min(200, limit));
      const isDeltaSync = Boolean(sinceUpdatedAt);
      const fetchLimit = isDeltaSync ? safeLimit : safeLimit + 1;

      let query = supabase
         .from('lucky_draw_attendants')
         .select(
            [
               'id',
               'salutation',
               'full_name',
               'ticket_code',
               'email',
               'phone',
               'company_name',
               'group_name',
               'department',
               'sale_in_charge',
               'accommodation',
               'representative_salutation',
               'representative',
               'representative_phone',
               'is_checked_in',
               'checked_in_at',
               'check_in_method',
               'updated_at',
            ].join(', '),
         )
         .eq('game_id', gameId)
         .eq('is_checked_in', true);

      if (sinceUpdatedAt) {
         query = query
            .gt('updated_at', sinceUpdatedAt)
            .order('updated_at', { ascending: false })
            .limit(fetchLimit);
      } else {
         query = query
            .order('checked_in_at', { ascending: false, nullsFirst: false })
            .order('id', { ascending: false })
            .limit(fetchLimit);

         if (beforeCheckedInAt && beforeId) {
            query = query.or(
               `checked_in_at.lt.${beforeCheckedInAt},and(checked_in_at.eq.${beforeCheckedInAt},id.lt.${beforeId})`,
            );
         } else if (beforeCheckedInAt) {
            query = query.lt('checked_in_at', beforeCheckedInAt);
         }
      }

      const response = await query;

      if (response.error) {
         throw new Error(response.error.message);
      }

      const rows = (response.data ?? []) as unknown as Types.Attendant[];
      const hasMore = isDeltaSync ? false : rows.length > safeLimit;
      const attendants = hasMore ? rows.slice(0, safeLimit) : rows;

      return {
         attendants,
         hasMore,
      };
   });

   return result;
};
