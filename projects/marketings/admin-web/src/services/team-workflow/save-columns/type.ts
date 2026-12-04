export interface ColumnEntry {
   columnId: string;
   orderIndex: number;
   isInitial: boolean;
}

export interface Request {
   teamId: string;
   activeColumns: ColumnEntry[];
}

export interface Response {
   count: number;
}

export type Service = (request: Request) => AdminWeb.Utilities.Trycatch.ResultAsync<Response>;
