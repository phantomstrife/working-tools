'use server';

import { getServerClient } from '@admin-web/adapters/supabase/server';
import { normalizeSalutation } from '@admin-web/services/game-lucky-draw/attendant-import-csv/constants';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

const isJwtAuthError = (code?: string, message?: string): boolean => {
   if (code && code.startsWith('PGRST30')) {
      return true;
   }

   return Boolean(message && /jwt|token|unauthorized/i.test(message));
};

export const useServicesGameLuckyDrawGuardAttendantUpdateRepresentative: Types.Service = async (request) => {
   const { gameId, attendantId, representativeSalutation, representative, representativePhone } = request;

   const result = await trycatchAsync(async () => {
      const normalizedRepresentative = representative?.trim() || null;
      const normalizedRepresentativePhone = representativePhone?.trim() || null;
      const hasRepresentativeSalutationField = representativeSalutation !== undefined;
      const parsedRepresentativeSalutation = hasRepresentativeSalutationField
         ? normalizeSalutation(representativeSalutation)
         : undefined;

      if (parsedRepresentativeSalutation === 'invalid') {
         throw new Error('services.game_lucky_draw.attendant.invalid_representative_salutation');
      }

      if (!gameId || !attendantId) {
         throw new Error('services.game_lucky_draw.attendant.not_found');
      }

      const supabase = await getServerClient();
      const rpc = await supabase.rpc('update_attendant_representative', {
         p_game_id: gameId,
         p_attendant_id: attendantId,
         p_has_rep_salutation: hasRepresentativeSalutationField,
         p_rep_salutation: hasRepresentativeSalutationField ? (parsedRepresentativeSalutation ?? null) : null,
         p_representative: normalizedRepresentative,
         p_rep_phone: normalizedRepresentativePhone,
      });

      if (rpc.error) {
         if (isJwtAuthError(rpc.error.code, rpc.error.message)) {
            throw new Error('services.user.unauthenticated');
         }

         throw new Error(rpc.error.message);
      }

      if (!rpc.data) {
         throw new Error('services.game_lucky_draw.attendant.not_found');
      }

      return rpc.data as unknown as Types.Attendant;
   });

   return result;
};
