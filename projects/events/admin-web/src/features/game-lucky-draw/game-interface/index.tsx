'use client';

import { useStoreLuckyDraw } from '@admin-web/stores/lucky-draw';

import { applyLuckyDrawDisplayOverride, resolveLuckyDrawDisplayConfig } from './constants';
import { LuckyDrawBoard as LuckyDrawTheme02 } from './theme-02';
import { LuckyDrawBoardTheme03 } from './theme-03';

import type * as Types from './type';

export const GameLuckyDrawInterface: AdminWeb.Component<Types.Properties> = (properties) => {
   const { game } = properties;
   const storeGameId = useStoreLuckyDraw((store) => store.gameId);
   const storeDisplayOverride = useStoreLuckyDraw((store) => store.displayOverride);

   if (!game) {
      return null;
   }

   const activeOverride = storeGameId === game.id ? storeDisplayOverride : null;
   const baseDisplay = resolveLuckyDrawDisplayConfig(game.config);
   const effectiveDisplay = applyLuckyDrawDisplayOverride(baseDisplay, activeOverride);

   switch (effectiveDisplay.theme) {
      case 'theme-03': {
         return (
            <LuckyDrawBoardTheme03
               width={effectiveDisplay.width}
               height={effectiveDisplay.height}
               fitMode={effectiveDisplay.fitMode}
               backgroundImageUrl={effectiveDisplay.effectiveBackgroundImageUrl}
            />
         );
      }

      case 'theme-02':
      default: {
         return (
            <LuckyDrawTheme02
               width={effectiveDisplay.width}
               height={effectiveDisplay.height}
               fitMode={effectiveDisplay.fitMode}
               backgroundImageUrl={effectiveDisplay.effectiveBackgroundImageUrl}
            />
         );
      }
   }
};
