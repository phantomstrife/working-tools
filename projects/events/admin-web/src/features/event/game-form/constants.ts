import { z } from 'zod';

import {
   FIT_MODE_OPTIONS,
   MAX_STAGE_DIMENSION,
   MIN_STAGE_DIMENSION,
   QR_CHECK_IN_MODES,
   RESOLUTION_PRESET_IDS,
} from '@admin-web/features/game-lucky-draw/game-interface/constants';

export const GAME_TYPE_OPTIONS: AdminWeb.Database.Game_Type[] = ['LUCKY_DRAW'];

export const GAME_STATUS_OPTIONS: AdminWeb.Database.Game_Status[] = ['READY', 'PENDING', 'LIVE', 'FINISHED'];

export const LUCKY_DRAW_THEME_OPTIONS: AdminWeb.Features.GameLuckyDraw.ThemeName[] = ['theme-02', 'theme-03'];

export const LUCKY_DRAW_RESOLUTION_PRESET_OPTIONS = RESOLUTION_PRESET_IDS;

export const LUCKY_DRAW_FIT_MODE_OPTIONS = FIT_MODE_OPTIONS;

export const LUCKY_DRAW_QR_CHECK_IN_MODE_OPTIONS = QR_CHECK_IN_MODES;

export const schema = z.object({
   event_id: z.string().trim().min(1, 'Vui lòng chọn sự kiện cho trò chơi.'),
   name: z.string().trim().min(2, 'Tên trò chơi phải có ít nhất 2 ký tự.'),
   game_type: z.enum(['LUCKY_DRAW']),
   status: z.enum(['PENDING', 'READY', 'LIVE', 'FINISHED']),
   qr_check_in_mode: z.enum(QR_CHECK_IN_MODES),
   theme: z.enum(['theme-02', 'theme-03']),
   resolution_preset: z.enum(RESOLUTION_PRESET_IDS),
   resolution_width: z
      .number({ error: 'Vui lòng nhập chiều rộng hợp lệ.' })
      .int('Chiều rộng phải là số nguyên.')
      .min(MIN_STAGE_DIMENSION, `Chiều rộng tối thiểu là ${MIN_STAGE_DIMENSION}.`)
      .max(MAX_STAGE_DIMENSION, `Chiều rộng tối đa là ${MAX_STAGE_DIMENSION}.`),
   resolution_height: z
      .number({ error: 'Vui lòng nhập chiều cao hợp lệ.' })
      .int('Chiều cao phải là số nguyên.')
      .min(MIN_STAGE_DIMENSION, `Chiều cao tối thiểu là ${MIN_STAGE_DIMENSION}.`)
      .max(MAX_STAGE_DIMENSION, `Chiều cao tối đa là ${MAX_STAGE_DIMENSION}.`),
   fit_mode: z.enum(FIT_MODE_OPTIONS),
   background_image_url: z.string().trim().optional().or(z.literal('')).nullable(),
   description: z.string().trim().optional().or(z.literal('')).nullable(),
});
