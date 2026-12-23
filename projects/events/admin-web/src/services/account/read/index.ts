'use client';

import { supabase } from '@admin-web/adapters/supabase/browser';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import { ACCOUNT_COLUMNS, ALLOWED_ROLES } from './constants';

import type * as Types from './type';

let inflightAccountRead: ReturnType<Types.Service> | null = null;

export const useServicesAccountRead: Types.Service = async () => {
   if (inflightAccountRead) {
      return inflightAccountRead;
   }

   inflightAccountRead = trycatchAsync(async () => {
      const sessionResult = await supabase.auth.getSession();
      const user = sessionResult.data.session?.user;

      if (sessionResult.error || !user) {
         throw new Error('services.user.unauthenticated');
      }

      // PostgREST cryptographically verifies the session JWT and enforces RLS (id = auth.uid())
      const account = await supabase.from('accounts').select(ACCOUNT_COLUMNS).eq('id', user.id).single();

      if (account.error || !account.data) {
         throw new Error('services.account.not_found');
      }

      if (!account.data.is_active) {
         throw new Error('services.account.deactivated');
      }

      if (!ALLOWED_ROLES.includes(account.data.role)) {
         throw new Error('services.account.access_denied');
      }

      return {
         id: account.data.id,
         email: account.data.email,
         full_name: account.data.full_name,
         role: account.data.role,
         company_id: account.data.company_id,
      };
   }).finally(() => {
      inflightAccountRead = null;
   });

   return inflightAccountRead;
};
