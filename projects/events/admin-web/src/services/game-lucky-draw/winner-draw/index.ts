import { randomInt } from 'crypto';

import { getTokenClient } from '@admin-web/adapters/supabase/token';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import { ALLOWED_ROLES, ATTENDANT_COLUMNS, ELIGIBLE_POOL_PAGE_SIZE, PRIZE_COLUMNS } from './constants';

import type * as Types from './type';

const isJwtAuthError = (code?: string, message?: string): boolean => {
   if (code && code.startsWith('PGRST30')) {
      return true;
   }

   return Boolean(message && /jwt|token|unauthorized/i.test(message));
};

const isAbsentForfeited = (metadata: unknown): boolean => {
   if (typeof metadata !== 'object' || metadata === null || Array.isArray(metadata)) {
      return false;
   }

   return Boolean((metadata as Record<string, unknown>).is_absent_forfeited);
};

const normalizeUuid = (id: string): string => {
   return id.trim().toLowerCase();
};

const normalizeUuidList = (value: unknown): string[] => {
   if (Array.isArray(value)) {
      return value
         .filter((item): item is string => typeof item === 'string')
         .map(normalizeUuid)
         .filter(Boolean);
   }

   if (typeof value === 'string') {
      const trimmed = value.trim();
      if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
         return trimmed
            .slice(1, -1)
            .split(',')
            .map((item) => normalizeUuid(item.replace(/^"|"$/g, '')))
            .filter(Boolean);
      }
   }

   return [];
};

const decodeJwtAppMetadata = (accessToken: string): Record<string, unknown> | null => {
   try {
      const parts = accessToken.split('.');
      if (parts.length !== 3 || !parts[1]) {
         return null;
      }

      const decoded = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8')) as Record<string, unknown>;
      const appMeta = decoded.app_metadata;

      if (typeof appMeta === 'object' && appMeta !== null && !Array.isArray(appMeta)) {
         return appMeta as Record<string, unknown>;
      }

      return null;
   } catch {
      return null;
   }
};

export const useServicesGameLuckyDrawWinnerDraw: Types.Service = async (request) => {
   const { accessToken, gameId, prizeId, revokeWinnerRecordId, excludeAttendantIds = [] } = request;

   const result = await trycatchAsync(async () => {
      if (!accessToken) {
         throw new Error('services.user.unauthenticated');
      }

      if (!gameId || !prizeId) {
         throw new Error('services.game_lucky_draw.draw.missing_fields');
      }

      // Fast pre-check on JWT role hint (authoritative signature, is_active, and RBAC checks run in PostgREST + commit_lucky_draw_winner RPC)
      const appMeta = decodeJwtAppMetadata(accessToken);
      if (appMeta?.is_active === false) {
         throw new Error('services.account.deactivated');
      }

      if (typeof appMeta?.role === 'string' && !ALLOWED_ROLES.includes(appMeta.role as Types.Account_Role)) {
         throw new Error('services.user.access_denied');
      }

      const userClient = getTokenClient(accessToken);

      const [gameQuery, prizesQuery, firstPoolPage, existingWinnerQuery] = await Promise.all([
         userClient.from('games').select('id').eq('id', gameId).maybeSingle(),
         userClient
            .from('lucky_draw_prizes')
            .select(PRIZE_COLUMNS)
            .eq('game_id', gameId)
            .returns<Types.Prize[]>(),
         userClient
            .from('lucky_draw_attendants')
            .select(ATTENDANT_COLUMNS)
            .eq('game_id', gameId)
            .eq('is_checked_in', true)
            .eq('has_won', false)
            .eq('is_draw_eligible', true)
            .order('id', { ascending: true })
            .range(0, ELIGIBLE_POOL_PAGE_SIZE - 1)
            .returns<Types.Attendant[]>(),
         revokeWinnerRecordId
            ? userClient
                 .from('lucky_draw_winners')
                 .select('id, attendant_id, prize_id')
                 .eq('id', revokeWinnerRecordId)
                 .eq('game_id', gameId)
                 .maybeSingle()
            : Promise.resolve(null),
      ]);

      const firstError =
         gameQuery.error ?? prizesQuery.error ?? firstPoolPage.error ?? existingWinnerQuery?.error ?? null;

      if (firstError) {
         if (isJwtAuthError(firstError.code, firstError.message)) {
            throw new Error('services.user.unauthenticated');
         }

         throw new Error(firstError.message);
      }

      if (!gameQuery.data) {
         throw new Error('services.game_lucky_draw.draw.game_not_assigned');
      }

      const allPrizes = prizesQuery.data ?? [];
      const currentPrize = allPrizes.find((item) => item.id === prizeId) ?? null;

      if (!currentPrize) {
         throw new Error('services.game_lucky_draw.prize.not_found');
      }

      let pendingRevokedAttendantId: string | null = null;
      let effectiveRemaining = currentPrize.remaining_quantity;

      if (revokeWinnerRecordId) {
         if (!existingWinnerQuery || !existingWinnerQuery.data) {
            throw new Error('services.game_lucky_draw.draw.winner_not_found');
         }

         pendingRevokedAttendantId = existingWinnerQuery.data.attendant_id;

         if (existingWinnerQuery.data.prize_id === currentPrize.id) {
            effectiveRemaining = Math.min(currentPrize.total_quantity, currentPrize.remaining_quantity + 1);
         }
      }

      if (effectiveRemaining <= 0) {
         throw new Error('services.game_lucky_draw.draw.prize_depleted');
      }

      const allCandidateRows: Types.Attendant[] = [...(firstPoolPage.data ?? [])];

      if (allCandidateRows.length === ELIGIBLE_POOL_PAGE_SIZE) {
         let offset = ELIGIBLE_POOL_PAGE_SIZE;

         while (true) {
            const poolQuery = await userClient
               .from('lucky_draw_attendants')
               .select(ATTENDANT_COLUMNS)
               .eq('game_id', gameId)
               .eq('is_checked_in', true)
               .eq('has_won', false)
               .eq('is_draw_eligible', true)
               .order('id', { ascending: true })
               .range(offset, offset + ELIGIBLE_POOL_PAGE_SIZE - 1)
               .returns<Types.Attendant[]>();

            if (poolQuery.error) {
               throw new Error(poolQuery.error.message);
            }

            const rows = poolQuery.data ?? [];
            allCandidateRows.push(...rows);

            if (rows.length < ELIGIBLE_POOL_PAGE_SIZE) {
               break;
            }

            offset += ELIGIBLE_POOL_PAGE_SIZE;
         }
      }

      const excludedSet = new Set<string>([
         ...excludeAttendantIds.map(normalizeUuid),
         ...(pendingRevokedAttendantId ? [normalizeUuid(pendingRevokedAttendantId)] : []),
      ]);

      const eligiblePool = allCandidateRows.filter(
         (attendant) =>
            !excludedSet.has(normalizeUuid(attendant.id)) && !isAbsentForfeited(attendant.custom_metadata),
      );

      if (eligiblePool.length === 0) {
         throw new Error('services.game_lucky_draw.draw.no_eligible_attendants');
      }

      const eligibleById = new Map(eligiblePool.map((item) => [normalizeUuid(item.id), item]));

      // Step 1: Check `currentPrize.designated_attendant_ids` in priority rank order (#1, #2, #3...).
      let picked: Types.Attendant | null = null;
      const designatedIds = normalizeUuidList(currentPrize.designated_attendant_ids);

      for (const attendantId of designatedIds) {
         const candidate = eligibleById.get(attendantId);
         if (candidate) {
            picked = candidate;
            break;
         }
      }

      // Step 2: Fallback to random draw with strict 3-tier cross-prize reservation protection.
      if (!picked) {
         const otherPrizes = allPrizes.filter((item) => item.id !== currentPrize.id);
         const reservedForAnyOtherPrize = new Set<string>();
         const reservedForActiveOtherPrizes = new Set<string>();
         const strictlyReservedForActiveOtherPrizes = new Set<string>();

         for (const otherPrize of otherPrizes) {
            const otherDesignatedIds = normalizeUuidList(otherPrize.designated_attendant_ids);
            const otherRemaining =
               revokeWinnerRecordId && existingWinnerQuery?.data?.prize_id === otherPrize.id
                  ? Math.min(otherPrize.total_quantity, (otherPrize.remaining_quantity ?? 0) + 1)
                  : (otherPrize.remaining_quantity ?? 0);
            const isOtherPrizeActive = otherRemaining > 0;
            let activeSlotsProtected = 0;

            for (const reservedId of otherDesignatedIds) {
               reservedForAnyOtherPrize.add(reservedId);

               if (isOtherPrizeActive) {
                  reservedForActiveOtherPrizes.add(reservedId);

                  if (activeSlotsProtected < otherRemaining && eligibleById.has(reservedId)) {
                     strictlyReservedForActiveOtherPrizes.add(reservedId);
                     activeSlotsProtected += 1;
                  }
               }
            }
         }

         const unreservedPool = eligiblePool.filter(
            (attendant) => !reservedForAnyOtherPrize.has(normalizeUuid(attendant.id)),
         );
         const notActiveReservedPool =
            unreservedPool.length > 0
               ? unreservedPool
               : eligiblePool.filter((attendant) => !reservedForActiveOtherPrizes.has(normalizeUuid(attendant.id)));
         const notStrictlyReservedPool =
            notActiveReservedPool.length > 0
               ? notActiveReservedPool
               : eligiblePool.filter(
                    (attendant) => !strictlyReservedForActiveOtherPrizes.has(normalizeUuid(attendant.id)),
                 );

         const randomPool = notStrictlyReservedPool.length > 0 ? notStrictlyReservedPool : eligiblePool;
         picked = randomPool[randomInt(0, randomPool.length)];
      }

      // Step 3: Commit winner (and optional absent-winner revocation) atomically via FOR UPDATE SQL RPC.
      const commitRpc = await userClient.rpc('commit_lucky_draw_winner', {
         p_game_id: gameId,
         p_prize_id: currentPrize.id,
         p_attendant_id: picked.id,
         p_revoke_winner_id: revokeWinnerRecordId ?? null,
      });

      if (commitRpc.error) {
         if (isJwtAuthError(commitRpc.error.code, commitRpc.error.message)) {
            throw new Error('services.user.unauthenticated');
         }

         throw new Error(commitRpc.error.message);
      }

      if (!commitRpc.data) {
         throw new Error('services.game_lucky_draw.draw.failed');
      }

      return commitRpc.data as unknown as Types.Response;
   });

   return result;
};
