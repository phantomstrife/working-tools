'use client';

import { getBrowserClient } from '@admin-web/adapters/supabase/browser';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

export const useServicesAccountLogin: Types.Service = async (request) => {
   const { email, password } = request;

   const result = await trycatchAsync(async () => {
      const supabase = getBrowserClient();
      const signIn = await supabase.auth.signInWithPassword({
         email: email.trim(),
         password,
      });

      if (signIn.error || !signIn.data.user) {
         throw new Error('services.account.invalid_credentials');
      }

      const account = await supabase
         .from('account')
         .select('id, role, is_active')
         .eq('id', signIn.data.user.id)
         .single();

      if (account.error || !account.data) {
         await supabase.auth.signOut();
         throw new Error('services.account.not_found');
      }

      if (!account.data.is_active) {
         await supabase.auth.signOut();
         throw new Error('services.account.deactivated');
      }

      return {
         role: account.data.role,
      };
   });

   return result;
};
