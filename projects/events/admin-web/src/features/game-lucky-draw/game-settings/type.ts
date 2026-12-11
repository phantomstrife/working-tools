export type Draw_Mode = AdminWeb.Features.GameLuckyDraw.DrawMode;
export type Fit_Mode = AdminWeb.Features.GameLuckyDraw.FitMode;
export type Resolution_Preset_Id = AdminWeb.Features.GameLuckyDraw.ResolutionPresetId;

export type ResizeDirection = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw';

export type LayoutMode = 'compact' | 'standard' | 'wide';

export type HeightMode = 'short' | 'regular';

export interface BoxRect {
   x: number;
   y: number;
   width: number;
   height: number;
}

export interface DraftDimensions {
   sourceKey: string;
   width: string;
   height: string;
}
