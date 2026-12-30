import {
   ATTENDANT_CSV_STANDARD_COLUMNS,
   BASIC_ATTENDANT_CSV_COLUMNS,
} from '@admin-web/services/game-lucky-draw/attendants-export-csv/constants';
import {
   BASIC_WINNER_CSV_COLUMNS,
   WINNER_CSV_STANDARD_COLUMNS,
} from '@admin-web/services/game-lucky-draw/winners-export-csv/constants';

import type * as Types from './type';

export const getStandardColumnsForMode = (mode: Types.ExportTargetMode): readonly Types.StandardColumnOption[] => {
   return mode === 'winners' ? WINNER_CSV_STANDARD_COLUMNS : ATTENDANT_CSV_STANDARD_COLUMNS;
};

export const getBasicColumnsForMode = (mode: Types.ExportTargetMode): readonly string[] => {
   return mode === 'winners' ? BASIC_WINNER_CSV_COLUMNS : BASIC_ATTENDANT_CSV_COLUMNS;
};

export const getExportEndpointForMode = (mode: Types.ExportTargetMode): string => {
   return mode === 'winners' ? '/api/game-lucky-draw/winners-export' : '/api/game-lucky-draw/attendants-export';
};
