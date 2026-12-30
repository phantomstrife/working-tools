'use server';

import { verifyGameAccess } from '@admin-web/services/game-lucky-draw/verify-game-access';
import { stringifyCsv } from '@admin-web/utilities/csv';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import { ATTENDANT_CSV_STANDARD_COLUMNS } from './constants';

import type * as Types from './type';

const PAGE_SIZE = 1000;

const ATTENDANT_EXPORT_COLUMNS = [
   'id',
   'ticket_code',
   'salutation',
   'full_name',
   'email',
   'phone',
   'citizen_id',
   'representative_salutation',
   'representative',
   'representative_phone',
   'company_name',
   'group_name',
   'department',
   'sale_in_charge',
   'accommodation',
   'email_status',
   'email_sent_at',
   'is_checked_in',
   'checked_in_at',
   'check_in_method',
   'is_draw_eligible',
   'has_won',
   'custom_metadata',
   'created_at',
].join(', ');

const sanitizeSlug = (value: string): string => {
   return (
      value
         .toLowerCase()
         .replace(/[^a-z0-9]+/g, '-')
         .replace(/^-+|-+$/g, '') || 'lucky-draw'
   );
};

const EMAIL_STATUS_LABELS: Record<AdminWeb.Database.Email_Status, string> = {
   NOT_SENT: 'Chưa gửi',
   SENDING: 'Đang gửi',
   SENT: 'Đã gửi',
   FAILED: 'Thất bại',
};

const CHECK_IN_METHOD_LABELS: Record<AdminWeb.Database.Check_In_Method, string> = {
   QR_SCAN: 'Quét mã QR',
   MANUAL_SEARCH: 'Tra cứu thủ công',
};

const formatDateTime = (iso: string | null): string => {
   if (!iso) {
      return '';
   }

   return new Date(iso).toLocaleString('vi-VN', {
      timeZone: 'Asia/Ho_Chi_Minh',
   });
};

const formatEmailStatus = (status: AdminWeb.Database.Email_Status | null): string => {
   return EMAIL_STATUS_LABELS[status ?? 'NOT_SENT'] ?? 'Chưa gửi';
};

const formatCheckInMethod = (method: AdminWeb.Database.Check_In_Method | null): string => {
   if (!method) {
      return '';
   }

   return CHECK_IN_METHOD_LABELS[method] ?? method;
};

const getEffectiveRepresentative = (row: Types.AttendantExportRow): string => {
   const rawRepName = (row.representative ?? '').trim();
   return rawRepName || (row.full_name ?? '').trim();
};

const getEffectiveRepresentativeSalutation = (row: Types.AttendantExportRow): string => {
   const rawRepName = (row.representative ?? '').trim();
   const rawRepSalutation = (row.representative_salutation ?? '').trim();
   const rawGuestSalutation = (row.salutation ?? '').trim();

   return rawRepName ? rawRepSalutation : rawRepSalutation || rawGuestSalutation;
};

const getEffectiveRepresentativePhone = (row: Types.AttendantExportRow): string => {
   const rawRepPhone = (row.representative_phone ?? '').trim();
   return rawRepPhone || (row.phone ?? '').trim();
};

const isAbsentForfeited = (metadata: unknown): boolean => {
   if (typeof metadata !== 'object' || metadata === null || Array.isArray(metadata)) {
      return false;
   }

   return Boolean((metadata as Record<string, unknown>).is_absent_forfeited);
};

const extractCustomMetadataCell = (
   metadata: AdminWeb.Database.GameLuckyDrawAttendant['custom_metadata'],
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

const buildStandardColumnDefinition = (
   key: Types.AttendantExportColumnKey,
   header: string,
): {
   header: string;
   getValue: (row: Types.AttendantExportRow) => string | number | boolean | null | undefined;
} => {
   switch (key) {
      case 'ticket_code':
         return { header, getValue: (row) => row.ticket_code ?? '' };
      case 'salutation':
         return { header, getValue: (row) => row.salutation ?? '' };
      case 'full_name':
         return { header, getValue: (row) => row.full_name ?? '' };
      case 'email':
         return { header, getValue: (row) => row.email ?? '' };
      case 'phone':
         return { header, getValue: (row) => row.phone ?? '' };
      case 'citizen_id':
         return { header, getValue: (row) => row.citizen_id ?? '' };
      case 'representative_salutation':
         return { header, getValue: (row) => getEffectiveRepresentativeSalutation(row) };
      case 'representative':
         return { header, getValue: (row) => getEffectiveRepresentative(row) };
      case 'representative_phone':
         return { header, getValue: (row) => getEffectiveRepresentativePhone(row) };
      case 'company_name':
         return { header, getValue: (row) => row.company_name ?? '' };
      case 'group_name':
         return { header, getValue: (row) => row.group_name ?? '' };
      case 'department':
         return { header, getValue: (row) => row.department ?? '' };
      case 'sale_in_charge':
         return { header, getValue: (row) => row.sale_in_charge ?? '' };
      case 'accommodation':
         return { header, getValue: (row) => (row.accommodation ? 'Có' : 'Không') };
      case 'email_status':
         return { header, getValue: (row) => formatEmailStatus(row.email_status) };
      case 'email_sent_at':
         return { header, getValue: (row) => formatDateTime(row.email_sent_at) };
      case 'is_checked_in':
         return { header, getValue: (row) => (row.is_checked_in ? 'Có' : 'Không') };
      case 'checked_in_at':
         return { header, getValue: (row) => formatDateTime(row.checked_in_at) };
      case 'check_in_method':
         return { header, getValue: (row) => formatCheckInMethod(row.check_in_method) };
      case 'is_draw_eligible':
         return { header, getValue: (row) => (row.is_draw_eligible ? 'Có' : 'Không') };
      case 'has_won':
         return { header, getValue: (row) => (row.has_won ? 'Có' : 'Không') };
      case 'is_absent_forfeited':
         return { header, getValue: (row) => (isAbsentForfeited(row.custom_metadata) ? 'Có' : 'Không') };
      case 'created_at':
         return { header, getValue: (row) => formatDateTime(row.created_at) };
   }
};

export const useServicesGameLuckyDrawAttendantsExportCsv: Types.Service = async (request) => {
   return trycatchAsync(async () => {
      const access = await verifyGameAccess({ gameId: request.gameId });

      if (access.error) {
         throw new Error(access.message);
      }

      const selectedStandardSet =
         request.columns !== undefined
            ? new Set<Types.AttendantExportColumnKey>(request.columns)
            : new Set<Types.AttendantExportColumnKey>(ATTENDANT_CSV_STANDARD_COLUMNS.map((col) => col.key));

      const activeStandardColumns = ATTENDANT_CSV_STANDARD_COLUMNS.filter((col) => selectedStandardSet.has(col.key)).map(
         (col) => buildStandardColumnDefinition(col.key, col.header),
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
         getValue: (row: Types.AttendantExportRow) => extractCustomMetadataCell(row.custom_metadata, metaKey),
      }));

      const finalColumns = [...activeStandardColumns, ...activeMetadataColumns];

      if (finalColumns.length === 0) {
         throw new Error('services.game_lucky_draw.attendant.csv_export_no_columns');
      }

      const { supabase, userId, game, event } = access.data;
      const allAttendants: Types.AttendantExportRow[] = [];
      let offset = 0;

      while (true) {
         const attendantsQuery = await supabase
            .from('lucky_draw_attendants')
            .select(ATTENDANT_EXPORT_COLUMNS)
            .eq('game_id', request.gameId)
            .order('ticket_code', { ascending: true })
            .order('created_at', { ascending: true })
            .order('id', { ascending: true })
            .range(offset, offset + PAGE_SIZE - 1)
            .returns<Types.AttendantExportRow[]>();

         if (attendantsQuery.error) {
            throw new Error(attendantsQuery.error.message);
         }

         const rows = attendantsQuery.data ?? [];
         allAttendants.push(...rows);

         if (rows.length < PAGE_SIZE) {
            break;
         }

         offset += PAGE_SIZE;
      }

      const csvContent = stringifyCsv(allAttendants, finalColumns);

      await supabase.from('logs').insert({
         account_id: userId,
         event_id: event.id,
         game_id: game.id,
         action_type: 'REPORT_EXPORT',
         target_entity: 'lucky_draw_attendants',
         metadata: {
            exported_count: allAttendants.length,
            column_count: finalColumns.length,
            metadata_keys: cleanMetadataKeys,
         },
      });

      const dateStamp = new Date().toISOString().slice(0, 10);
      const fileName = `attendants-${sanitizeSlug(game.name)}-${dateStamp}.csv`;

      return {
         csvContent,
         fileName,
         totalCount: allAttendants.length,
      };
   });
};
