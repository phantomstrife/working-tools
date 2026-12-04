import { createClient } from '@supabase/supabase-js';

import { SUPABASE } from './constants';

import type * as Types from './type';

export const getAdminClient: Types.Get_Admin_Client = () => {
   if (typeof window !== 'undefined') {
      throw new Error('Supabase admin client cannot be instantiated in browser context.');
   }

   const serviceRoleKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY;

   if (!serviceRoleKey) {
      throw new Error('Missing SUPABASE_SERVICE_ROLE_KEY environment variable.');
   }

   return createClient<Types.Database>(SUPABASE.URL, serviceRoleKey, {
      auth: {
         autoRefreshToken: false,
         persistSession: false,
      },
   });
};
