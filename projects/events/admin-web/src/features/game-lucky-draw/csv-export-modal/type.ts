export type ExportTargetMode = 'attendants' | 'winners';

export interface StandardColumnOption {
   key: string;
   header: string;
}

export interface Properties {
   gameId: string;
   mode: ExportTargetMode;
   onCancel?: () => void;
   onSuccess?: (totalCount: number) => void;
}

export interface State {
   selectedColumns: string[];
   availableMetadataKeys: string[];
   selectedMetadataKeys: string[];
   rowsWithMetadataCount: number;
   isLoadingMetadata: boolean;
   customMetadataKeyInput: string;
   isExporting: boolean;
}
