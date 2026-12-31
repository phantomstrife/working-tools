export type Qr_Check_In_Mode = AdminWeb.Features.GameLuckyDraw.QrCheckInMode;

export interface Request {
   gameId: string;
   qrCheckInMode: Qr_Check_In_Mode;
}

export interface Response {
   game: AdminWeb.Database.Game;
}

export type Service = (request: Request) => AdminWeb.Utilities.Trycatch.ResultAsync<Response>;
