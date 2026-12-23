import { cache } from 'react';

import { getServerClient } from '@admin-web/adapters/supabase/server';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

const VALID_ROLES = new Set<Types.Account_Role>([
   'SUPER_ADMIN',
   'ADMIN',
   'FIELD_STAFF',
   'GUARD',
   'NOT_ASSIGNED',
]);

const readServerUserCached = cache(async () => {
   return trycatchAsync(async () => {
      const supabase = await getServerClient();
      const claimsResult = await supabase.auth.getClaims();
      const claims = claimsResult.data?.claims;
      const userId = typeof claims?.sub === 'string' ? claims.sub : '';

      if (claimsResult.error || !userId) {
         throw new Error('services.user.unauthenticated');
      }

      const appMeta =
         typeof claims?.app_metadata === 'object' && claims.app_metadata !== null
            ? (claims.app_metadata as Record<string, unknown>)
            : null;

      if (appMeta?.is_active === false) {
         throw new Error('services.user.unauthenticated');
      }

      const metaRole = typeof appMeta?.role === 'string' ? (appMeta.role as Types.Account_Role) : null;

      if (metaRole && VALID_ROLES.has(metaRole)) {
         const metaCompanyId = typeof appMeta?.company_id === 'string' ? appMeta.company_id : '';

         return {
            role: metaRole,
            companyId: metaCompanyId,
         };
      }

      // Fallback only for pre-backfill JWTs lacking app_metadata.role
      const account = await supabase
         .from('accounts')
         .select('role, company_id, is_active')
         .eq('id', userId)
         .single();

      if (account.error || !account.data || !account.data.is_active) {
         throw new Error('services.user.unauthenticated');
      }

      return {
         role: account.data.role,
         companyId: account.data.company_id || '',
      };
   });
});

export const useServicesUserRead: Types.Service = async () => {
   return readServerUserCached();
};
