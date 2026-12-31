export interface Request {
   id?: string;
   eventId: string;
   name: string;
   game_type: AdminWeb.Database.Game_Type;
   status?: AdminWeb.Database.Game_Status | null;
   description?: string | null;
   theme?: AdminWeb.Features.GameLuckyDraw.ThemeName;
   resolution?: AdminWeb.Features.GameLuckyDraw.ResolutionConfig;
   backgroundImageUrl?: string | null;
   qrCheckInMode?: AdminWeb.Features.GameLuckyDraw.QrCheckInMode;
}

export interface Response {
   game: AdminWeb.Database.Game;
}

export type Service = (request: Request) => AdminWeb.Utilities.Trycatch.ResultAsync<Response>;
