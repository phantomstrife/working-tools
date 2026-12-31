import type * as Types from './type';

export const LIVE_CHECK_IN_PAGE_SIZE = 50;

export const VIRTUAL_ROW_GAP_PX = 0;
export const VIRTUAL_ROW_BASE_HEIGHT_PX = 76;
export const VIRTUAL_ROW_EXTENDED_HEIGHT_PX = 104;
export const VIRTUAL_OVERSCAN_COUNT = 5;
export const VIRTUAL_DEFAULT_VIEWPORT_HEIGHT_PX = 520;

export const NEW_ARRIVAL_HIGHLIGHT_MS = 12_000;
export const LIVE_CHECK_IN_RECENT_WINDOW_MS = 90_000;
export const RELATIVE_TIME_TICK_MS = 15_000;
export const LIVE_DELTA_SYNC_INTERVAL_MS = 3_000;
export const STATS_RECONCILE_DEBOUNCE_MS = 500;
export const TOP_STICKY_SCROLL_THRESHOLD_PX = 24;

export const hasExtendedAttendantRow = (attendant: Types.Attendant): boolean => {
   return Boolean(
      attendant.accommodation ||
         attendant.representative?.trim() ||
         attendant.representative_phone?.trim() ||
         attendant.sale_in_charge?.trim(),
   );
};

export const getVirtualRowSlotHeight = (attendant: Types.Attendant): number => {
   return hasExtendedAttendantRow(attendant)
      ? VIRTUAL_ROW_EXTENDED_HEIGHT_PX
      : VIRTUAL_ROW_BASE_HEIGHT_PX;
};

export const normalizeVietnameseSearch = (raw: string): string => {
   return raw
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'd')
      .toLowerCase()
      .trim();
};
