'use server';

import { verifyGameAccess } from '@admin-web/services/game-lucky-draw/verify-game-access';
import { stringifyCsv } from '@admin-web/utilities/csv';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import { WINNER_CSV_STANDARD_COLUMNS } from './constants';

import type * as Types from './type';

const unwrapRelation = <T>(relation: T | T[] | null | undefined): T | null => {
   if (!relation) {
      return null;
   }

   return Array.isArray(relation) ? (relation[0] ?? null) : relation;
};

const sanitizeSlug = (value: string): string => {
   return (
      value
         .toLowerCase()
         .replace(/[^a-z0-9]+/g, '-')
         .replace(/^-+|-+$/g, '') || 'lucky-draw'
   );
};

const formatDateTime = (iso: string | null): string => {
   if (!iso) {
      return '';
   }

   return new Date(iso).toLocaleString('vi-VN', {
      timeZone: 'Asia/Ho_Chi_Minh',
   });
};

const extractCustomMetadataCell = (
   metadata: AdminWeb.Database.GameLuckyDrawAttendant['custom_metadata'] | undefined,
   targetKey: string,
): string | number | boolean => {
   if (typeof metadata !== 'object' || metadata === null || Array.isArray(metadata)) {
      return '';
   }

   const record = metadata as Record<string, unknown>;
   let rawValue: unknown = targetKey in record ? record[targetKey] : undefined;

   if (rawValue === undefined) {
      const matchedEntry = Object.entries(record).find(([entryKey]) => entryKey.trim() === targetKey);
      rawValue = matchedEntry?.[1];
   }

   if (rawValue === null || rawValue === undefined) {
      return '';
   }

   if (typeof rawValue === 'string' || typeof rawValue === 'number' || typeof rawValue === 'boolean') {
      return rawValue;
   }

   return JSON.stringify(rawValue);
};

const buildWinnerColumnDefinition = (
   key: Types.WinnerExportColumnKey,
   header: string,
): {
   header: string;
   getValue: (row: Types.WinnerQueryRow) => string | number | boolean | null | undefined;
} => {
   switch (key) {
      case 'prize_tier_order':
         return { header, getValue: (row) => unwrapRelation(row.prize)?.tier_order ?? '' };
      case 'prize_name':
         return { header, getValue: (row) => unwrapRelation(row.prize)?.name ?? '' };
      case 'prize_description':
         return { header, getValue: (row) => unwrapRelation(row.prize)?.description ?? '' };
      case 'ticket_code':
         return { header, getValue: (row) => unwrapRelation(row.attendant)?.ticket_code ?? '' };
      case 'citizen_id':
         return { header, getValue: (row) => unwrapRelation(row.attendant)?.citizen_id ?? '' };
      case 'salutation':
         return { header, getValue: (row) => unwrapRelation(row.attendant)?.salutation ?? '' };
      case 'full_name':
         return { header, getValue: (row) => unwrapRelation(row.attendant)?.full_name ?? '' };
      case 'email':
         return { header, getValue: (row) => unwrapRelation(row.attendant)?.email ?? '' };
      case 'phone':
         return { header, getValue: (row) => unwrapRelation(row.attendant)?.phone ?? '' };
      case 'representative_salutation':
         return { header, getValue: (row) => unwrapRelation(row.attendant)?.representative_salutation ?? '' };
      case 'representative':
         return { header, getValue: (row) => unwrapRelation(row.attendant)?.representative ?? '' };
      case 'representative_phone':
         return { header, getValue: (row) => unwrapRelation(row.attendant)?.representative_phone ?? '' };
      case 'company_name':
         return { header, getValue: (row) => unwrapRelation(row.attendant)?.company_name ?? '' };
      case 'group_name':
         return { header, getValue: (row) => unwrapRelation(row.attendant)?.group_name ?? '' };
      case 'department':
         return { header, getValue: (row) => unwrapRelation(row.attendant)?.department ?? '' };
      case 'sale_in_charge':
         return { header, getValue: (row) => unwrapRelation(row.attendant)?.sale_in_charge ?? '' };
      case 'accommodation':
         return { header, getValue: (row) => (unwrapRelation(row.attendant)?.accommodation ? 'Có' : 'Không') };
      case 'won_at':
         return { header, getValue: (row) => formatDateTime(row.won_at) };
   }
};

export const useServicesGameLuckyDrawWinnersExportCsv: Types.Service = async (request) => {
   return trycatchAsync(async () => {
      const access = await verifyGameAccess({ gameId: request.gameId });

      if (access.error) {
         throw new Error(access.message);
      }

      const selectedStandardSet =
         request.columns !== undefined
            ? new Set<Types.WinnerExportColumnKey>(request.columns)
            : new Set<Types.WinnerExportColumnKey>(WINNER_CSV_STANDARD_COLUMNS.map((col) => col.key));

      const activeStandardColumns = WINNER_CSV_STANDARD_COLUMNS.filter((col) => selectedStandardSet.has(col.key)).map(
         (col) => buildWinnerColumnDefinition(col.key, col.header),
      );

      const seenMeta = new Set<string>();
      const cleanMetadataKeys = (request.metadataKeys ?? [])
         .map((key) => key.trim())
         .filter((key) => {
            if (!key || seenMeta.has(key)) {
               return false;
            }
            seenMeta.add(key);
            return true;
         });

      const activeMetadataColumns = cleanMetadataKeys.map((metaKey) => ({
         header: metaKey,
         getValue: (row: Types.WinnerQueryRow) =>
            extractCustomMetadataCell(unwrapRelation(row.attendant)?.custom_metadata, metaKey),
      }));

      const finalColumns = [...activeStandardColumns, ...activeMetadataColumns];

      if (finalColumns.length === 0) {
         throw new Error('services.game_lucky_draw.attendant.csv_export_no_columns');
      }

      const { supabase, userId, game, event } = access.data;
      const allWinners: Types.WinnerQueryRow[] = [];
      const pageSize = 1000;
      let offset = 0;

      while (true) {
         const winnersQuery = await supabase
            .from('lucky_draw_winners')
            .select(
               `
               id,
               won_at,
               prize:lucky_draw_prizes!lucky_draw_winners_prize_id_fkey (
                  id,
                  name,
                  tier_order,
                  description
               ),
               attendant:lucky_draw_attendants!lucky_draw_winners_attendant_id_fkey (
                  id,
                  ticket_code,
                  citizen_id,
                  salutation,
                  full_name,
                  email,
                  phone,
                  company_name,
                  group_name,
                  department,
                  sale_in_charge,
                  accommodation,
                  representative_salutation,
                  representative,
                  representative_phone,
                  custom_metadata
               )
            `,
            )
            .eq('game_id', request.gameId)
            .order('won_at', { ascending: true })
            .order('id', { ascending: true })
            .range(offset, offset + pageSize - 1);

         if (winnersQuery.error) {
            throw new Error(winnersQuery.error.message);
         }

         const rows = (winnersQuery.data ?? []) as unknown as Types.WinnerQueryRow[];
         allWinners.push(...rows);

         if (rows.length < pageSize) {
            break;
         }

         offset += pageSize;
      }

      allWinners.sort((rowA, rowB) => {
         const prizeA = unwrapRelation(rowA.prize);
         const prizeB = unwrapRelation(rowB.prize);
         const tierDiff = (prizeA?.tier_order ?? 9999) - (prizeB?.tier_order ?? 9999);

         if (tierDiff !== 0) {
            return tierDiff;
         }

         return (rowA.won_at ?? '').localeCompare(rowB.won_at ?? '');
      });

      const csvContent = stringifyCsv(allWinners, finalColumns);

      await supabase.from('logs').insert({
         account_id: userId,
         event_id: event.id,
         game_id: game.id,
         action_type: 'REPORT_EXPORT',
         target_entity: 'lucky_draw_winners',
         metadata: {
            exported_count: allWinners.length,
            column_count: finalColumns.length,
            metadata_keys: cleanMetadataKeys,
         },
      });

      const dateStamp = new Date().toISOString().slice(0, 10);
      const fileName = `winners-${sanitizeSlug(game.name)}-${dateStamp}.csv`;

      return {
         csvContent,
         fileName,
         totalCount: allWinners.length,
      };
   });
};
