import { supabase } from '@admin-web/adapters/supabase/browser';
import { useStoreSession } from '@admin-web/stores/session';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

const VALID_ROLES = new Set<Types.Account_Role>([
   'SUPER_ADMIN',
   'ADMIN',
   'FIELD_STAFF',
   'GUARD',
   'NOT_ASSIGNED',
]);

export const useServicesUserRead: Types.Service = async () => {
   const result = await trycatchAsync(async () => {
      const sessionStore = useStoreSession.getState();

      if (sessionStore.status === 'AUTHENTICATED' && sessionStore.account) {
         return {
            role: sessionStore.account.role,
            companyId: sessionStore.account.company_id || '',
         };
      }

      const sessionResult = await supabase.auth.getSession();
      const user = sessionResult.data.session?.user;

      if (sessionResult.error || !user) {
         throw new Error('services.user.unauthenticated');
      }

      const appMeta = user.app_metadata as Record<string, unknown> | undefined;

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

      const account = await supabase
         .from('accounts')
         .select('role, company_id, is_active')
         .eq('id', user.id)
         .single();

      if (account.error || !account.data || !account.data.is_active) {
         throw new Error('services.user.unauthenticated');
      }

      return {
         role: account.data.role,
         companyId: account.data.company_id || '',
      };
   });

   return result;
};
