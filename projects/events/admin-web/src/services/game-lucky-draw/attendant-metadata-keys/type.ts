export interface Request {
   gameId: string;
   signal?: AbortSignal;
}

export interface Response {
   metadataKeys: string[];
   rowsWithMetadataCount: number;
}

export type Service = (request: Request) => AdminWeb.Utilities.Trycatch.ResultAsync<Response>;
