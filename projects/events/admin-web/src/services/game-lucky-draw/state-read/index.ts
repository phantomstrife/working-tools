'use client';

import { supabase } from '@admin-web/adapters/supabase/browser';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import { PAGE_SIZE, PARTICIPANT_COLUMNS, PRIZE_COLUMNS, WINNER_COLUMNS } from './constants';

import type * as Types from './type';

const isAbsentForfeited = (metadata: unknown): boolean => {
   if (typeof metadata !== 'object' || metadata === null || Array.isArray(metadata)) {
      return false;
   }

   return Boolean((metadata as Record<string, unknown>).is_absent_forfeited);
};

export const useServicesGameLuckyDrawStateRead: Types.Service = async (request) => {
   const { gameId } = request;

   const result = await trycatchAsync(async () => {
      const [prizesQuery, firstParticipantsPage, firstWinnersPage] = await Promise.all([
         supabase
            .from('lucky_draw_prizes')
            .select(PRIZE_COLUMNS)
            .eq('game_id', gameId)
            .order('tier_order', { ascending: true })
            .order('created_at', { ascending: true })
            .returns<Types.Prize_Row[]>(),
         supabase
            .from('lucky_draw_attendants')
            .select(PARTICIPANT_COLUMNS)
            .eq('game_id', gameId)
            .eq('is_checked_in', true)
            .order('checked_in_at', { ascending: true })
            .order('id', { ascending: true })
            .range(0, PAGE_SIZE - 1)
            .returns<Types.Participant_Row[]>(),
         supabase
            .from('lucky_draw_winners')
            .select(WINNER_COLUMNS)
            .eq('game_id', gameId)
            .order('won_at', { ascending: true })
            .order('id', { ascending: true })
            .range(0, PAGE_SIZE - 1)
            .returns<Types.Winner_Row[]>(),
      ]);

      if (prizesQuery.error) {
         throw new Error(prizesQuery.error.message);
      }

      if (firstParticipantsPage.error) {
         throw new Error(firstParticipantsPage.error.message);
      }

      if (firstWinnersPage.error) {
         throw new Error(firstWinnersPage.error.message);
      }

      const participantRows: Types.Participant_Row[] = [...(firstParticipantsPage.data ?? [])];

      if (participantRows.length === PAGE_SIZE) {
         let offset = PAGE_SIZE;

         while (true) {
            const nextPage = await supabase
               .from('lucky_draw_attendants')
               .select(PARTICIPANT_COLUMNS)
               .eq('game_id', gameId)
               .eq('is_checked_in', true)
               .order('checked_in_at', { ascending: true })
               .order('id', { ascending: true })
               .range(offset, offset + PAGE_SIZE - 1)
               .returns<Types.Participant_Row[]>();

            if (nextPage.error) {
               throw new Error(nextPage.error.message);
            }

            const batch = nextPage.data ?? [];
            participantRows.push(...batch);

            if (batch.length < PAGE_SIZE) {
               break;
            }

            offset += PAGE_SIZE;
         }
      }

      const winnerRows: Types.Winner_Row[] = [...(firstWinnersPage.data ?? [])];

      if (winnerRows.length === PAGE_SIZE) {
         let offset = PAGE_SIZE;

         while (true) {
            const nextPage = await supabase
               .from('lucky_draw_winners')
               .select(WINNER_COLUMNS)
               .eq('game_id', gameId)
               .order('won_at', { ascending: true })
               .order('id', { ascending: true })
               .range(offset, offset + PAGE_SIZE - 1)
               .returns<Types.Winner_Row[]>();

            if (nextPage.error) {
               throw new Error(nextPage.error.message);
            }

            const batch = nextPage.data ?? [];
            winnerRows.push(...batch);

            if (batch.length < PAGE_SIZE) {
               break;
            }

            offset += PAGE_SIZE;
         }
      }

      const prizes: Types.Prize[] = (prizesQuery.data ?? []).map((row) => ({
         id: row.id,
         name: row.name,
         description: row.description,
         imageUrl: row.image_url ?? '',
         tierOrder: row.tier_order,
         totalQuantity: row.total_quantity,
         remainingQuantity: row.remaining_quantity,
      }));

      const participants: Types.Participant[] = participantRows.map((row) => ({
         id: row.id,
         ticketCode: row.ticket_code,
         salutation: row.salutation?.trim() || null,
         name: row.full_name,
         phone: row.phone?.trim() || null,
         representativeSalutation: row.representative_salutation?.trim() || null,
         representative: row.representative?.trim() || null,
         representativePhone: row.representative_phone?.trim() || null,
         companyName: row.company_name,
         groupName: row.group_name,
         department: row.department,
         hasWon: Boolean(row.has_won),
         isAbsentForfeited: isAbsentForfeited(row.custom_metadata),
         isDrawEligible: Boolean(row.is_draw_eligible),
      }));

      const winners: Types.Winner_Entry[] = winnerRows.flatMap((row) => {
         const attendant = Array.isArray(row.attendant) ? row.attendant[0] : row.attendant;

         if (!attendant) {
            return [];
         }

         return [
            {
               id: row.id,
               prizeId: row.prize_id,
               attendantId: row.attendant_id,
               ticketCode: attendant.ticket_code,
               salutation: attendant.salutation?.trim() || null,
               name: attendant.full_name,
               phone: attendant.phone?.trim() || null,
               representativeSalutation: attendant.representative_salutation?.trim() || null,
               representative: attendant.representative?.trim() || null,
               representativePhone: attendant.representative_phone?.trim() || null,
               companyName: attendant.company_name,
               groupName: attendant.group_name,
               department: attendant.department,
               wonAt: row.won_at,
            },
         ];
      });

      return {
         prizes,
         participants,
         winners,
      };
   });

   return result;
};
