'use server';

import { getServerClient } from '@admin-web/adapters/supabase/server';
import { useServicesUserRead } from '@admin-web/services/user/read/server';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

const EVENT_WITH_GAMES_COLUMNS = `
   id,
   company_id,
   name,
   slug,
   description,
   location_name,
   location_address,
   start_time,
   end_time,
   banner_url,
   theme_config,
   status,
   created_at,
   updated_at,
   games (
      id,
      event_id,
      name,
      description,
      game_type,
      config,
      is_dev_only,
      status,
      created_at,
      updated_at
   )
`;

export const useServicesEventGetGames: Types.Service = async (request) => {
   const result = await trycatchAsync(async () => {
      const serviceUserRead = await useServicesUserRead();

      if (serviceUserRead.error) {
         throw new Error(serviceUserRead.message);
      }

      const isSuperAdmin = serviceUserRead.data.role === 'SUPER_ADMIN';
      const companyId = (isSuperAdmin && request?.companyId) || serviceUserRead.data.companyId;

      const supabase = await getServerClient();
      const events = await supabase
         .from('events')
         .select(EVENT_WITH_GAMES_COLUMNS)
         .eq('company_id', companyId)
         .returns<Types.Event[]>();

      if (events.error) {
         throw new Error(events.error.message);
      }

      return {
         event: events.data ?? [],
      };
   });

   return result;
};
