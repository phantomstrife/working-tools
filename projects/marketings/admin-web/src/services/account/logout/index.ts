'use client';

import { getBrowserClient } from '@admin-web/adapters/supabase/browser';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

export const useServicesAccountLogout: Types.Service = async () => {
   const result = await trycatchAsync(async () => {
      const supabase = getBrowserClient();
      const signOut = await supabase.auth.signOut();

      if (signOut.error) {
         throw new Error(signOut.error.message);
      }

      return {
         success: true as const,
      };
   });

   return result;
};
