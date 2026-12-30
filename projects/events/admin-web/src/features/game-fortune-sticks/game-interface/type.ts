export type Shake_Mode = AdminWeb.Features.GameFortuneSticks.ShakeMode;
export type Draw_Phase = AdminWeb.Features.GameFortuneSticks.DrawPhase;
export type Box_Shape_Id = AdminWeb.Features.GameFortuneSticks.BoxShapeId;
export type Stick_Image_Fit = AdminWeb.Features.GameFortuneSticks.StickImageFit;
export type Ticket_Density = AdminWeb.Features.GameFortuneSticks.TicketDensity;
export type Box_Geometry = AdminWeb.Features.GameFortuneSticks.BoxGeometry;
export type Visual_Config = AdminWeb.Features.GameFortuneSticks.VisualConfig;
export type Prize = AdminWeb.Features.GameFortuneSticks.Prize;
export type Participant = AdminWeb.Features.GameFortuneSticks.Participant;
export type Winner_Record = AdminWeb.Features.GameFortuneSticks.WinnerRecord;

export interface Draw_Request {
   count: number;
   prizeId: string | null;
   excludeParticipantIds: string[];
}

export interface Properties {
   className?: string;
   /** Eligible/registered participants from DB (falls back to configurable preview pool when omitted) */
   participants?: Participant[];
   /** Optional prize tiers from DB (falls back to preview prizes when omitted) */
   prizes?: Prize[];
   /** Optional controlled selected prize ID */
   selectedPrizeId?: string;
   /** Optional initial winners ledger from DB */
   initialWinners?: Winner_Record[];
   /** Optional visual & brand customization config (storable in games.config JSONB) */
   visualConfig?: Partial<Visual_Config>;
   /** Optional async backend hook for atomic batch drawing N winners from Supabase RPC */
   onRequestDraw?: (request: Draw_Request) => Promise<Participant[]>;
   /** Optional callback fired when N sticks finish flying out and reveal as tickets */
   onDrawComplete?: (winners: Winner_Record[], prize: Prize | null) => void;
   /** Optional callback when operator switches active prize */
   onPrizeChange?: (prizeId: string) => void;
}

export interface Stick_Slot {
   slotIndex: number;
   depthLayer: 'back' | 'mid' | 'front';
   offsetXPercent: number;
   tiltDeg: number;
   heightPercent: number;
   clatterDelayMs: number;
   toneVariant: 'crimson' | 'bamboo' | 'imperial';
   isRisingWinner: boolean;
   riseDelayMs: number;
}

export interface Flying_Stick_Vector {
   index: number;
   targetXvw: number;
   targetYvh: number;
   rotateDeg: number;
   delayMs: number;
   ticketCode: string;
}

export interface Ticket_Card_View {
   id: string;
   orderNumber: number;
   ticketCode: string;
   displayName: string;
   subtitle: string;
   phone: string;
   isCompactName: boolean;
}

export type Grid_Layout_Variant = 'cols_1' | 'cols_2' | 'cols_3' | 'cols_4' | 'cols_5';

export interface State {
   phase: Draw_Phase;
   shakeMode: Shake_Mode;
   drawCountInput: string;
   selectedPrizeIndex: number;
   isMuted: boolean;
   isFullscreen: boolean;
   hideHud: boolean;
   showWinnersDrawer: boolean;
   showCustomizerDrawer: boolean;
   winnersPrizeFilter: string;
   revealPage: number;
   currentBatchWinners: Winner_Record[];
   winnersLedger: Winner_Record[];
   localParticipants: Participant[];
   localPrizes: Prize[];
   simulationPoolInput: string;
   visual: Visual_Config;
   isRequestingBackend: boolean;
}
