import { getTokenClient } from '@admin-web/adapters/supabase/token';
import { normalizeSalutation } from '@admin-web/services/game-lucky-draw/attendant-import-csv/constants';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

const isJwtAuthError = (code?: string, message?: string): boolean => {
   if (code && code.startsWith('PGRST30')) {
      return true;
   }

   return Boolean(message && /jwt|token|unauthorized/i.test(message));
};

export const useServicesGameLuckyDrawAttendantCheckIn: Types.Service = async (request) => {
   const {
      accessToken,
      gameId,
      method,
      action = 'CONFIRM',
      qrCodePayload = '',
      attendantId = '',
      searchQuery = '',
      representativeSalutation,
      representative,
      representativePhone,
   } = request;

   const result = await trycatchAsync(async () => {
      if (!accessToken) {
         throw new Error('services.user.unauthenticated');
      }

      const payload = qrCodePayload.trim();

      if (
         !gameId ||
         (action !== 'LOOKUP' && action !== 'CONFIRM') ||
         (method === 'QR_SCAN' && !payload && !attendantId) ||
         (method === 'MANUAL_SEARCH' && !attendantId)
      ) {
         throw new Error('services.game_lucky_draw.check_in.missing_fields');
      }

      if (method === 'QR_SCAN' && payload) {
         const [payloadGameId, payloadTicket, payloadNonce] = payload.split(':');

         if (!payloadGameId || !payloadTicket || !payloadNonce) {
            throw new Error('services.game_lucky_draw.check_in.invalid_qr');
         }

         if (payloadGameId !== gameId) {
            throw new Error('services.game_lucky_draw.check_in.qr_wrong_game');
         }
      }

      const hasRepresentativeSalutationField = representativeSalutation !== undefined;
      const parsedRepresentativeSalutation = hasRepresentativeSalutationField
         ? normalizeSalutation(representativeSalutation)
         : undefined;

      if (parsedRepresentativeSalutation === 'invalid') {
         throw new Error('services.game_lucky_draw.attendant.invalid_representative_salutation');
      }

      const hasRepresentativeField = representative !== undefined;
      const hasRepresentativePhoneField = representativePhone !== undefined;

      const supabase = getTokenClient(accessToken);
      const rpc = await supabase.rpc('check_in_attendant', {
         p_game_id: gameId,
         p_method: method,
         p_action: action,
         p_qr_code_payload: payload || null,
         p_attendant_id: attendantId || null,
         p_search_query: searchQuery || null,
         p_has_rep_salutation: hasRepresentativeSalutationField,
         p_rep_salutation: hasRepresentativeSalutationField ? (parsedRepresentativeSalutation ?? null) : null,
         p_has_representative: hasRepresentativeField,
         p_representative: hasRepresentativeField ? representative?.trim() || null : null,
         p_has_rep_phone: hasRepresentativePhoneField,
         p_rep_phone: hasRepresentativePhoneField ? representativePhone?.trim() || null : null,
      });

      if (rpc.error) {
         if (isJwtAuthError(rpc.error.code, rpc.error.message)) {
            throw new Error('services.user.unauthenticated');
         }

         throw new Error(rpc.error.message);
      }

      if (!rpc.data) {
         throw new Error('services.game_lucky_draw.check_in.failed');
      }

      return rpc.data as unknown as Types.Response;
   });

   return result;
};
