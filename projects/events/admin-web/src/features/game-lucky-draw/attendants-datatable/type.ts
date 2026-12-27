import type { Ref } from 'react';

export interface ImperativeHandle {
   manualRefresh: () => Promise<void>;
}

export interface Properties {
   ref?: Ref<ImperativeHandle>;
   gameId: string;
   isLoading?: boolean;
   onImportCsv?: () => void;
   onUpdateCsv?: () => void;
   onSendEmails?: (selectedAttendants: Attendant[]) => void;
   onExportAttendants?: () => void;
   onExportWinners?: () => void;
   onCreate?: () => void;
   onEdit?: (attendant: Attendant) => void;
   onDelete?: (attendant: Attendant) => void;
}

export interface State {
   attendants: Attendant[];
   totalCount: number;
   page: number;
   pageSize: number;
   search: string;
   debouncedSearch: string;
   filter: Filter;
   isLoading: boolean;
   targetAttendant: Attendant | null;
   csvExportMode: CsvExportMode;
   isDeleting: boolean;
   isSendingEmails: boolean;
   isSendingAllEmails: boolean;
   togglingEligibilityIds: Record<string, boolean>;
}

export type CsvExportMode = 'attendants' | 'winners';

export type Attendant = AdminWeb.Database.GameLuckyDrawAttendant;
export type Filter = AdminWeb.Features.GameLuckyDraw.Attendant.Filter;
export type EmailStatus = AdminWeb.Database.Email_Status;

export type HandleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => void;
export type HandleFilterChange = (event: React.ChangeEvent<HTMLSelectElement>) => void;
export type HandlePageChange = (nextPage: number) => void;
export type HandlePageSizeChange = (nextPageSize: number) => void;
export type HandleSendEmails = (selectedAttendants: Attendant[], clearSelection: () => void) => Promise<void>;
export type HandleToggleEligibility = (attendant: Attendant) => Promise<void>;
