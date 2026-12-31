export type Attendant = AdminWeb.Features.GameLuckyDraw.CheckIn.Attendant;
export type Salutation = AdminWeb.Features.GameLuckyDraw.Attendant.Salutation;
export type Check_In_Result = AdminWeb.Features.GameLuckyDraw.CheckIn.Result;
export type Qr_Check_In_Mode = AdminWeb.Features.GameLuckyDraw.QrCheckInMode;
export type Game_Config = AdminWeb.Database.Game['config'];
export type Qr_Mode = 'SCANNER' | 'CAMERA';
export type Camera_Hud_Status = 'IDLE' | 'VERIFYING' | 'PREVIEW' | 'SUCCESS' | 'ALREADY' | 'ERROR';

export interface Properties {
   gameId: string;
   gameConfig?: Game_Config;
}

export interface Recent_Entry {
   attendant: Attendant;
   status: AdminWeb.Features.GameLuckyDraw.CheckIn.Status;
   at: number;
}

export interface State {
   totalCount: number;
   checkedInCount: number;
   isStatsLoading: boolean;
   qrMode: Qr_Mode;
   qrInput: string;
   isQrSubmitting: boolean;
   lastScannedPayload: string;
   isCameraActive: boolean;
   isCameraStarting: boolean;
   cameraError: string;
   searchKeyword: string;
   lastSearchedKeyword: string;
   isSearching: boolean;
   searchResults: Attendant[];
   checkingInAttendantId: string;
   editingAttendant: Attendant | null;
   representativeSalutationInput: string;
   representativeInput: string;
   representativePhoneInput: string;
   isSavingRepresentative: boolean;
   previewRepresentativeSalutationInput: string;
   previewRepresentativeInput: string;
   previewRepresentativePhoneInput: string;
   isConfirmingCheckIn: boolean;
   isSavingInlineRepresentative: boolean;
   lastResult: Check_In_Result | null;
   recentHistory: Recent_Entry[];
}
