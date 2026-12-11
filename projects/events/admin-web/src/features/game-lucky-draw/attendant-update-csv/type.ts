import type * as UpdateServiceTypes from '@admin-web/services/game-lucky-draw/attendant-update-csv/type';
import type * as CsvTypes from '@admin-web/utilities/csv/type';

export interface Properties {
   gameId: string;
   onSuccess?: (summary: UpdateSummary) => void;
   onCancel?: () => void;
}

export interface State {
   fileName: string;
   csvContent: string;
   headers: string[];
   previewRows: CsvTypes.Parsed_Csv_Row[];
   totalRows: number;
   isDragOver: boolean;
   summary: UpdateSummary | null;
}

export type UpdateSummary = UpdateServiceTypes.Response;
export type HandleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => void;
export type HandleDragEvent = (event: React.DragEvent<HTMLLabelElement>) => void;
