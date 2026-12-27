'use server';

import {
   BATCH_CHUNK_SIZE,
   EMAIL_REGEX,
   FETCH_PAGE_SIZE,
   IGNORED_EXPORT_READONLY_KEYS,
   STANDARD_CSV_COLUMNS,
   normalizeCsvHeaderKey,
   normalizeSalutation,
   parseBooleanCell,
   parseCheckInMethodCell,
   parseCheckInStatusCell,
   parseCheckedInAtCell,
} from '@admin-web/services/game-lucky-draw/attendant-import-csv/constants';
import { verifyGameAccess } from '@admin-web/services/game-lucky-draw/verify-game-access';
import { parseCsv } from '@admin-web/utilities/csv';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

const EXISTING_ATTENDANT_SELECT_COLUMNS = [
   'id',
   'ticket_code',
   'qr_code_payload',
   'salutation',
   'full_name',
   'citizen_id',
   'email',
   'phone',
   'company_name',
   'group_name',
   'department',
   'representative_salutation',
   'representative',
   'representative_phone',
   'sale_in_charge',
   'accommodation',
   'is_draw_eligible',
   'is_checked_in',
   'check_in_method',
   'checked_in_at',
   'checked_in_by',
   'email_status',
   'email_sent_at',
   'has_won',
   'custom_metadata',
].join(', ');

interface ExistingAttendantRow {
   id: string;
   ticket_code: string;
   qr_code_payload: string;
   salutation: string | null;
   full_name: string;
   citizen_id: string | null;
   email: string | null;
   phone: string | null;
   company_name: string | null;
   group_name: string | null;
   department: string | null;
   representative_salutation: string | null;
   representative: string | null;
   representative_phone: string | null;
   sale_in_charge: string | null;
   accommodation: boolean | null;
   is_draw_eligible: boolean;
   is_checked_in: boolean | null;
   check_in_method: AdminWeb.Database.Check_In_Method | null;
   checked_in_at: string | null;
   checked_in_by: string | null;
   email_status: AdminWeb.Database.Email_Status | null;
   email_sent_at: string | null;
   has_won: boolean | null;
   custom_metadata: AdminWeb.Database.GameLuckyDrawAttendant['custom_metadata'];
}

export const useServicesGameLuckyDrawAttendantUpdateCsv: Types.Service = async (request) => {
   return trycatchAsync(async () => {
      const access = await verifyGameAccess({ gameId: request.gameId });

      if (access.error) {
         throw new Error(access.message);
      }

      const { supabase, userId } = access.data;
      const parsed = parseCsv(request.csvContent);

      if (parsed.headers.length === 0 || parsed.rows.length === 0) {
         throw new Error('services.game_lucky_draw.attendant.csv_empty');
      }

      const headerMap = new Map<string, string>();
      parsed.headers.forEach((rawHeader) => {
         headerMap.set(rawHeader, normalizeCsvHeaderKey(rawHeader));
      });

      const normalizedHeaders = new Set(headerMap.values());
      if (!normalizedHeaders.has('ticket_code')) {
         throw new Error('services.game_lucky_draw.attendant.csv_update_missing_ticket_code');
      }

      const updatableHeaders = [...normalizedHeaders].filter(
         (key) => key !== 'ticket_code' && !IGNORED_EXPORT_READONLY_KEYS.has(key),
      );
      if (updatableHeaders.length === 0) {
         throw new Error('services.game_lucky_draw.attendant.csv_update_no_updatable_columns');
      }

      const standardKeysSet = new Set<string>(STANDARD_CSV_COLUMNS);
      const existingMap = new Map<string, ExistingAttendantRow>();

      let offset = 0;
      while (true) {
         const batch = await supabase
            .from('lucky_draw_attendants')
            .select(EXISTING_ATTENDANT_SELECT_COLUMNS)
            .eq('game_id', request.gameId)
            .order('id', { ascending: true })
            .range(offset, offset + FETCH_PAGE_SIZE - 1)
            .returns<ExistingAttendantRow[]>();

         if (batch.error) {
            throw new Error(batch.error.message);
         }

         const items = batch.data ?? [];
         items.forEach((item) => {
            existingMap.set(item.ticket_code.toLowerCase(), item);
         });

         if (items.length < FETCH_PAGE_SIZE) {
            break;
         }

         offset += FETCH_PAGE_SIZE;
      }

      const seenInFile = new Set<string>();
      const toUpdate: AdminWeb.Database.GameLuckyDrawAttendantInsert[] = [];
      const errors: Types.RowError[] = [];
      const updateNowIso = new Date().toISOString();

      parsed.rows.forEach((rawRow, index) => {
         const rowNumber = index + 2;
         const normalizedRow: Record<string, string> = {};
         const customMetadata: Record<string, string> = {};

         Object.entries(rawRow).forEach(([rawHeader, cellValue]) => {
            const normalizedKey = headerMap.get(rawHeader) ?? normalizeCsvHeaderKey(rawHeader);
            const trimmedValue = cellValue.trim();

            if (IGNORED_EXPORT_READONLY_KEYS.has(normalizedKey)) {
               return;
            }

            if (standardKeysSet.has(normalizedKey)) {
               normalizedRow[normalizedKey] = trimmedValue;
            } else if (trimmedValue !== '') {
               customMetadata[rawHeader.trim()] = trimmedValue;
            }
         });

         const ticketCode = normalizedRow.ticket_code ?? '';

         if (!ticketCode) {
            errors.push({
               row: rowNumber,
               reason: 'missing_ticket_code',
            });
            return;
         }

         const ticketLookupKey = ticketCode.toLowerCase();

         if (seenInFile.has(ticketLookupKey)) {
            errors.push({
               row: rowNumber,
               ticket_code: ticketCode,
               reason: 'duplicate_in_file',
            });
            return;
         }

         seenInFile.add(ticketLookupKey);

         const existing = existingMap.get(ticketLookupKey);
         if (!existing) {
            errors.push({
               row: rowNumber,
               ticket_code: ticketCode,
               reason: 'ticket_not_found',
            });
            return;
         }

         const citizenId = normalizedRow.citizen_id ?? '';
         const parsedSalutation = normalizeSalutation(normalizedRow.salutation ?? '');
         const fullName = normalizedRow.full_name ?? '';
         const email = normalizedRow.email ?? '';
         const phone = normalizedRow.phone ?? '';
         const companyName = normalizedRow.company_name ?? '';
         const groupName = normalizedRow.group_name ?? '';
         const department = normalizedRow.department ?? '';
         const parsedRepresentativeSalutation = normalizeSalutation(normalizedRow.representative_salutation ?? '');
         const representative = normalizedRow.representative ?? '';
         const representativePhone = normalizedRow.representative_phone ?? '';
         const saleInCharge = normalizedRow.sale_in_charge ?? '';
         const parsedAccommodation = parseBooleanCell(normalizedRow.accommodation ?? '');
         const parsedIsDrawEligible = parseBooleanCell(normalizedRow.is_draw_eligible ?? '');
         const parsedIsCheckedIn = parseCheckInStatusCell(normalizedRow.is_checked_in ?? '');
         const parsedCheckInMethod = parseCheckInMethodCell(normalizedRow.check_in_method ?? '');
         const parsedCheckedInAt = parseCheckedInAtCell(normalizedRow.checked_in_at ?? '');

         if (fullName && fullName.length < 2) {
            errors.push({
               row: rowNumber,
               ticket_code: ticketCode,
               reason: 'invalid_full_name',
            });
            return;
         }

         if (parsedSalutation === 'invalid') {
            errors.push({
               row: rowNumber,
               ticket_code: ticketCode,
               reason: 'invalid_salutation',
            });
            return;
         }

         if (parsedRepresentativeSalutation === 'invalid') {
            errors.push({
               row: rowNumber,
               ticket_code: ticketCode,
               reason: 'invalid_representative_salutation',
            });
            return;
         }

         if (email && !EMAIL_REGEX.test(email)) {
            errors.push({
               row: rowNumber,
               ticket_code: ticketCode,
               reason: 'invalid_email',
            });
            return;
         }

         if (parsedAccommodation === 'invalid') {
            errors.push({
               row: rowNumber,
               ticket_code: ticketCode,
               reason: 'invalid_accommodation',
            });
            return;
         }

         if (parsedIsDrawEligible === 'invalid') {
            errors.push({
               row: rowNumber,
               ticket_code: ticketCode,
               reason: 'invalid_is_draw_eligible',
            });
            return;
         }

         if (parsedIsCheckedIn === 'invalid') {
            errors.push({
               row: rowNumber,
               ticket_code: ticketCode,
               reason: 'invalid_is_checked_in',
            });
            return;
         }

         if (parsedCheckInMethod === 'invalid') {
            errors.push({
               row: rowNumber,
               ticket_code: ticketCode,
               reason: 'invalid_check_in_method',
            });
            return;
         }

         if (parsedCheckedInAt === 'invalid') {
            errors.push({
               row: rowNumber,
               ticket_code: ticketCode,
               reason: 'invalid_checked_in_at',
            });
            return;
         }

         const hasCheckInDetails = parsedCheckInMethod !== null || parsedCheckedInAt !== null;
         const existingWasCheckedIn = Boolean(existing.is_checked_in);

         let nextIsCheckedIn: boolean;
         let nextCheckInMethod: AdminWeb.Database.Check_In_Method | null;
         let nextCheckedInAt: string | null;
         let nextCheckedInBy: string | null;

         if (parsedIsCheckedIn === false) {
            nextIsCheckedIn = false;
            nextCheckInMethod = null;
            nextCheckedInAt = null;
            nextCheckedInBy = null;
         } else if (parsedIsCheckedIn === true || hasCheckInDetails) {
            nextIsCheckedIn = true;
            nextCheckInMethod =
               parsedCheckInMethod ?? (existingWasCheckedIn ? existing.check_in_method : null) ?? 'MANUAL_SEARCH';
            nextCheckedInAt =
               parsedCheckedInAt ?? (existingWasCheckedIn ? existing.checked_in_at : null) ?? updateNowIso;
            nextCheckedInBy = (existingWasCheckedIn ? existing.checked_in_by : null) ?? userId;
         } else {
            nextIsCheckedIn = existingWasCheckedIn;
            nextCheckInMethod = existing.check_in_method;
            nextCheckedInAt = existing.checked_in_at;
            nextCheckedInBy = existing.checked_in_by;
         }

         const nextEmail = email ? email : existing.email;
         const emailChanged = (existing.email ?? null) !== (nextEmail ?? null);

         const hasCustomMetadata = Object.keys(customMetadata).length > 0;
         const existingMeta =
            typeof existing.custom_metadata === 'object' &&
            existing.custom_metadata !== null &&
            !Array.isArray(existing.custom_metadata)
               ? (existing.custom_metadata as Record<string, unknown>)
               : {};
         const nextCustomMetadata = hasCustomMetadata
            ? ({ ...existingMeta, ...customMetadata } as AdminWeb.Database.GameLuckyDrawAttendant['custom_metadata'])
            : existing.custom_metadata;

         toUpdate.push({
            id: existing.id,
            game_id: request.gameId,
            ticket_code: existing.ticket_code,
            qr_code_payload: existing.qr_code_payload,
            salutation: parsedSalutation !== null ? parsedSalutation : existing.salutation,
            full_name: fullName ? fullName : existing.full_name,
            citizen_id: citizenId ? citizenId : existing.citizen_id,
            email: nextEmail,
            phone: phone ? phone : existing.phone,
            company_name: companyName ? companyName : existing.company_name,
            group_name: groupName ? groupName : existing.group_name,
            department: department ? department : existing.department,
            representative_salutation:
               parsedRepresentativeSalutation !== null
                  ? parsedRepresentativeSalutation
                  : existing.representative_salutation,
            representative: representative ? representative : existing.representative,
            representative_phone: representativePhone ? representativePhone : existing.representative_phone,
            sale_in_charge: saleInCharge ? saleInCharge : existing.sale_in_charge,
            accommodation: parsedAccommodation !== null ? parsedAccommodation : existing.accommodation,
            is_draw_eligible: parsedIsDrawEligible !== null ? parsedIsDrawEligible : existing.is_draw_eligible,
            is_checked_in: nextIsCheckedIn,
            check_in_method: nextCheckInMethod,
            checked_in_at: nextCheckedInAt,
            checked_in_by: nextCheckedInBy,
            email_status: emailChanged ? 'NOT_SENT' : existing.email_status,
            email_sent_at: emailChanged ? null : existing.email_sent_at,
            has_won: existing.has_won,
            custom_metadata: nextCustomMetadata,
            updated_at: updateNowIso,
         });
      });

      for (let i = 0; i < toUpdate.length; i += BATCH_CHUNK_SIZE) {
         const chunk = toUpdate.slice(i, i + BATCH_CHUNK_SIZE);
         const updateResult = await supabase.from('lucky_draw_attendants').upsert(chunk, {
            onConflict: 'id',
         });

         if (updateResult.error) {
            throw new Error(updateResult.error.message);
         }
      }

      return {
         totalRows: parsed.rows.length,
         updatedCount: toUpdate.length,
         skippedCount: errors.length,
         errors,
      };
   });
};
