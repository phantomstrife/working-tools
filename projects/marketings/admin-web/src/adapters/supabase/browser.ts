import { createBrowserClient } from '@supabase/ssr';

import { SUPABASE } from './constants';

import type * as Types from './type';

let browserClient: ReturnType<Types.Get_Browser_Client> | null = null;

export const getBrowserClient: Types.Get_Browser_Client = () => {
   if (!browserClient) {
      browserClient = createBrowserClient<Types.Database>(SUPABASE.URL, SUPABASE.ANON_KEY);
   }

   return browserClient;
};
