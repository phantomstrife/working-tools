'use server';

import { verifyGameAccess } from '@admin-web/services/game-lucky-draw/verify-game-access';
import { parseCsv } from '@admin-web/utilities/csv';
import { generateQrCodePayload } from '@admin-web/utilities/qr-code';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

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
} from './constants';

import type * as Types from './type';

export const useServicesGameLuckyDrawAttendantImportCsv: Types.Service = async (request) => {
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
      if (!normalizedHeaders.has('full_name') || !normalizedHeaders.has('ticket_code')) {
         throw new Error('services.game_lucky_draw.attendant.csv_missing_headers');
      }

      const standardKeysSet = new Set<string>(STANDARD_CSV_COLUMNS);

      const existingMap = new Map<
         string,
         {
            id: string;
            ticket_code: string;
            email: string | null;
            qr_code_payload: string;
            is_draw_eligible: boolean;
            is_checked_in: boolean | null;
            check_in_method: AdminWeb.Database.Check_In_Method | null;
            checked_in_at: string | null;
            checked_in_by: string | null;
         }
      >();

      let offset = 0;
      while (true) {
         const batch = await supabase
            .from('lucky_draw_attendants')
            .select(
               'id, ticket_code, email, qr_code_payload, is_draw_eligible, is_checked_in, check_in_method, checked_in_at, checked_in_by',
            )
            .eq('game_id', request.gameId)
            .order('id', { ascending: true })
            .range(offset, offset + FETCH_PAGE_SIZE - 1);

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
      const toInsert: AdminWeb.Database.GameLuckyDrawAttendantInsert[] = [];
      const toUpdate: AdminWeb.Database.GameLuckyDrawAttendantInsert[] = [];
      const errors: Types.RowError[] = [];
      const importNowIso = new Date().toISOString();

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

         const citizenId = normalizedRow.citizen_id ?? '';
         const parsedSalutation = normalizeSalutation(normalizedRow.salutation ?? '');
         const fullName = normalizedRow.full_name ?? '';
         const ticketCode = normalizedRow.ticket_code ?? '';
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

         if (!fullName || !ticketCode) {
            errors.push({
               row: rowNumber,
               ticket_code: ticketCode || undefined,
               reason: 'missing_required_fields',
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

         const hasCustomMetadata = Object.keys(customMetadata).length > 0;
         const existing = existingMap.get(ticketLookupKey);
         const hasCheckInDetails = parsedCheckInMethod !== null || parsedCheckedInAt !== null;
         const existingWasCheckedIn = Boolean(existing?.is_checked_in);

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
               parsedCheckInMethod ??
               (existingWasCheckedIn ? (existing?.check_in_method ?? null) : null) ??
               'MANUAL_SEARCH';
            nextCheckedInAt =
               parsedCheckedInAt ?? (existingWasCheckedIn ? (existing?.checked_in_at ?? null) : null) ?? importNowIso;
            nextCheckedInBy = (existingWasCheckedIn ? (existing?.checked_in_by ?? null) : null) ?? userId;
         } else if (existing) {
            nextIsCheckedIn = existingWasCheckedIn;
            nextCheckInMethod = existing.check_in_method;
            nextCheckedInAt = existing.checked_in_at;
            nextCheckedInBy = existing.checked_in_by;
         } else {
            nextIsCheckedIn = false;
            nextCheckInMethod = null;
            nextCheckedInAt = null;
            nextCheckedInBy = null;
         }

         if (existing) {
            const nextEmail = email || null;
            const emailChanged = (existing.email ?? null) !== nextEmail;

            toUpdate.push({
               id: existing.id,
               game_id: request.gameId,
               citizen_id: citizenId || null,
               ...(normalizedHeaders.has('salutation') ? { salutation: parsedSalutation } : {}),
               full_name: fullName,
               ticket_code: existing.ticket_code,
               qr_code_payload: existing.qr_code_payload,
               email: nextEmail,
               phone: phone || null,
               company_name: companyName || null,
               ...(normalizedHeaders.has('group_name') ? { group_name: groupName || null } : {}),
               department: department || null,
               ...(normalizedHeaders.has('representative_salutation')
                  ? { representative_salutation: parsedRepresentativeSalutation }
                  : {}),
               ...(normalizedHeaders.has('representative') ? { representative: representative || null } : {}),
               ...(normalizedHeaders.has('representative_phone')
                  ? { representative_phone: representativePhone || null }
                  : {}),
               sale_in_charge: saleInCharge || null,
               ...(parsedAccommodation !== null ? { accommodation: parsedAccommodation } : {}),
               is_draw_eligible: parsedIsDrawEligible ?? existing.is_draw_eligible,
               is_checked_in: nextIsCheckedIn,
               check_in_method: nextCheckInMethod,
               checked_in_at: nextCheckedInAt,
               checked_in_by: nextCheckedInBy,
               ...(hasCustomMetadata ? { custom_metadata: customMetadata } : {}),
               ...(emailChanged ? { email_status: 'NOT_SENT', email_sent_at: null } : {}),
               updated_at: importNowIso,
            });
            return;
         }

         toInsert.push({
            game_id: request.gameId,
            citizen_id: citizenId || null,
            salutation: parsedSalutation,
            full_name: fullName,
            ticket_code: ticketCode,
            qr_code_payload: generateQrCodePayload(request.gameId, ticketCode),
            email: email || null,
            phone: phone || null,
            company_name: companyName || null,
            group_name: groupName || null,
            department: department || null,
            representative_salutation: parsedRepresentativeSalutation,
            representative: representative || null,
            representative_phone: representativePhone || null,
            sale_in_charge: saleInCharge || null,
            accommodation: parsedAccommodation ?? false,
            is_draw_eligible: parsedIsDrawEligible ?? true,
            custom_metadata: hasCustomMetadata ? customMetadata : null,
            email_status: 'NOT_SENT',
            is_checked_in: nextIsCheckedIn,
            check_in_method: nextCheckInMethod,
            checked_in_at: nextCheckedInAt,
            checked_in_by: nextCheckedInBy,
            has_won: false,
         });
      });

      for (let i = 0; i < toInsert.length; i += BATCH_CHUNK_SIZE) {
         const chunk = toInsert.slice(i, i + BATCH_CHUNK_SIZE);
         const insertResult = await supabase.from('lucky_draw_attendants').insert(chunk);

         if (insertResult.error) {
            throw new Error(insertResult.error.message);
         }
      }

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
         insertedCount: toInsert.length,
         updatedCount: toUpdate.length,
         skippedCount: errors.length,
         errors,
      };
   });
};

