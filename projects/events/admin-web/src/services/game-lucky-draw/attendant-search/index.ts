'use client';

import { supabase } from '@admin-web/adapters/supabase/browser';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import { ATTENDANT_SEARCH_COLUMNS } from './constants';

import type * as Types from './type';

export const useServicesGameLuckyDrawAttendantSearch: Types.Service = async (request) => {
   const { gameId, page = 1, pageSize = 10, search = '', filter = '', includeCount = true } = request;

   const result = await trycatchAsync(async () => {
      const trimmedSearch = search.trim();
      const from = (page - 1) * pageSize;
      const to = from + pageSize - 1;

      let query = (
         includeCount
            ? supabase.from('lucky_draw_attendants').select(ATTENDANT_SEARCH_COLUMNS, { count: 'exact' })
            : supabase.from('lucky_draw_attendants').select(ATTENDANT_SEARCH_COLUMNS)
      ).eq('game_id', gameId);

      if (trimmedSearch) {
         query = query.ilike('search_text', `%${trimmedSearch}%`);
      }

      if (filter === 'CHECKED_IN') {
         query = query.eq('is_checked_in', true);
      } else if (filter === 'NOT_CHECKED_IN') {
         query = query.eq('is_checked_in', false);
      } else if (filter === 'WINNER') {
         query = query.eq('has_won', true);
      } else if (filter === 'NOT_WINNER') {
         query = query.eq('has_won', false);
      } else if (filter === 'ABSENT_FORFEITED') {
         query = query.contains('custom_metadata', { is_absent_forfeited: true });
      } else if (filter === 'EMAIL_SENT') {
         query = query.eq('email_status', 'SENT');
      } else if (filter === 'EMAIL_PENDING') {
         query = query.or('email_status.is.null,email_status.eq.NOT_SENT,email_status.eq.FAILED');
      } else if (filter === 'DRAW_ELIGIBLE') {
         query = query.eq('is_draw_eligible', true);
      } else if (filter === 'DRAW_INELIGIBLE') {
         query = query.eq('is_draw_eligible', false);
      }

      const attendants = await query
         .order('ticket_code', { ascending: false })
         .range(from, to)
         .returns<Types.Attendant[]>();

      if (attendants.error) {
         throw new Error(attendants.error.message);
      }

      return {
         attendants: attendants.data ?? [],
         totalCount: includeCount ? (attendants.count ?? 0) : null,
      };
   });

   return result;
};
