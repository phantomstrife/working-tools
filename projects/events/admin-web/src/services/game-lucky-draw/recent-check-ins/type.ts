export type Attendant = AdminWeb.Features.GameLuckyDraw.CheckIn.Attendant & {
   updated_at?: string | null;
};

export interface Request {
   gameId: string;
   limit?: number;
   beforeCheckedInAt?: string | null;
   beforeId?: string | null;
   sinceUpdatedAt?: string | null;
}

export interface Response {
   attendants: Attendant[];
   hasMore: boolean;
}

export type Service = (request: Request) => AdminWeb.Utilities.Trycatch.ResultAsync<Response>;
