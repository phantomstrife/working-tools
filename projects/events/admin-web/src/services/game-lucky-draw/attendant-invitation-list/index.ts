'use client';

import { supabase } from '@admin-web/adapters/supabase/browser';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

const PAGE_SIZE = 1000;

const CARD_ATTENDANT_COLUMNS = [
   'id',
   'ticket_code',
   'qr_code_payload',
   'salutation',
   'full_name',
   'company_name',
   'group_name',
   'department',
   'phone',
   'email',
   'sale_in_charge',
   'accommodation',
   'representative_salutation',
   'representative',
   'is_checked_in',
   'email_status',
   'custom_metadata',
   //
].join(', ');

export const useServicesGameLuckyDrawAttendantInvitationList: Types.Service = async (request) => {
   const { gameId, scope = 'ALL', signal } = request;

   return trycatchAsync(async () => {
      if (!gameId) {
         return {
            attendants: [],
         };
      }

      const allAttendants: Types.AttendantCard[] = [];
      let offset = 0;

      while (true) {
         if (signal?.aborted) {
            throw new Error('AbortError');
         }

         let builder = supabase
            .from('lucky_draw_attendants')
            .select(CARD_ATTENDANT_COLUMNS)
            .eq('game_id', gameId);

         if (scope === 'NOT_CHECKED_IN') {
            builder = builder.eq('is_checked_in', false);
         } else if (scope === 'EMAIL_PENDING') {
            builder = builder.or('email_status.is.null,email_status.eq.NOT_SENT,email_status.eq.FAILED');
         }

         if (signal) {
            builder = builder.abortSignal(signal);
         }

         const query = await builder
            .order('ticket_code', { ascending: true })
            .order('id', { ascending: true })
            .range(offset, offset + PAGE_SIZE - 1)
            .returns<Types.AttendantCard[]>();

         if (query.error) {
            throw new Error(query.error.message);
         }

         const rows = query.data ?? [];
         allAttendants.push(...rows);

         if (rows.length < PAGE_SIZE) {
            break;
         }

         offset += PAGE_SIZE;
      }

      return {
         attendants: allAttendants,
      };
   });
};
