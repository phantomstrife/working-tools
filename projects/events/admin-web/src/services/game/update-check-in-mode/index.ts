'use server';

import { getServerClient } from '@admin-web/adapters/supabase/server';
import { isQrCheckInMode } from '@admin-web/features/game-lucky-draw/game-interface/constants';
import { useServicesUserRead } from '@admin-web/services/user/read/server';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

const getConfigObject = (config: AdminWeb.Database.Game['config']): Record<string, unknown> => {
   if (typeof config === 'object' && config !== null && !Array.isArray(config)) {
      return config as Record<string, unknown>;
   }

   return {};
};

export const useServicesGameUpdateCheckInMode: Types.Service = async (request) => {
   return trycatchAsync(async () => {
      const { gameId, qrCheckInMode } = request;

      if (!gameId || !isQrCheckInMode(qrCheckInMode)) {
         throw new Error('services.game.save_failed');
      }

      const serviceUserRead = await useServicesUserRead();

      if (serviceUserRead.error) {
         throw new Error(serviceUserRead.message);
      }

      const { role, companyId: userCompanyId } = serviceUserRead.data;

      if (role !== 'SUPER_ADMIN' && role !== 'ADMIN') {
         throw new Error('services.user.access_denied');
      }

      const supabase = await getServerClient();

      const existingGame = await supabase
         .from('games')
         .select('id, event_id, config')
         .eq('id', gameId)
         .single();

      if (existingGame.error || !existingGame.data) {
         throw new Error('services.game_lucky_draw.game_not_found');
      }

      const eventQuery = await supabase
         .from('events')
         .select('id, company_id')
         .eq('id', existingGame.data.event_id)
         .single();

      if (eventQuery.error || !eventQuery.data) {
         throw new Error('services.event.not_found');
      }

      if (role === 'ADMIN' && eventQuery.data.company_id !== userCompanyId) {
         throw new Error('services.user.access_denied');
      }

      const nextConfig: AdminWeb.Database.Game['config'] = {
         ...getConfigObject(existingGame.data.config),
         qrCheckInMode,
      } as AdminWeb.Database.Game['config'];

      const updated = await supabase
         .from('games')
         .update({
            config: nextConfig,
            updated_at: new Date().toISOString(),
         })
         .eq('id', gameId)
         .select('*')
         .single();

      if (updated.error || !updated.data) {
         throw new Error(updated.error?.message || 'services.game.save_failed');
      }

      return {
         game: updated.data,
      };
   });
};
