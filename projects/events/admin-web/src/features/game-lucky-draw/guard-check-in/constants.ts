import { SALUTATION_OPTIONS } from '@admin-web/services/game-lucky-draw/attendant-import-csv/constants';

export { SALUTATION_OPTIONS };

export const SHOW_QR_SCANNER_BLOCK = true;

export const SEARCH_DEBOUNCE_MS = 350;
export const MIN_SEARCH_KEYWORD_LENGTH = 3;
export const CAMERA_SCAN_INTERVAL_MS = 180;
export const CAMERA_RESCAN_EMPTY_FRAMES = 3;
export const RECENT_HISTORY_LIMIT = 6;

export const MODAL_ID = {
   EDIT_REPRESENTATIVE: 'guard-edit-representative-modal',
} as const;
