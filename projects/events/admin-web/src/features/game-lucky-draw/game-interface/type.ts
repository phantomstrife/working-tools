export type Assigned_Game = AdminWeb.Features.Game.AssignedGame;
export type Theme_Name = AdminWeb.Features.GameLuckyDraw.ThemeName;
export type Fit_Mode = AdminWeb.Features.GameLuckyDraw.FitMode;

export interface Stage_Display_Props {
   width: number;
   height: number;
   fitMode: Fit_Mode;
   backgroundImageUrl: string;
}

export interface Properties {
   game: Assigned_Game | null;
}
