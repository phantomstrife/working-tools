export type Provider_Type = AdminWeb.Database.Storage_Provider_Type;

export interface Upload_Input {
   key: string;
   body: Buffer | Uint8Array;
   contentType: string;
   cacheControl?: string;
   upsert?: boolean;
}

export interface Upload_Result {
   provider: Provider_Type;
   bucket: string;
   key: string;
}

export interface Download_Input {
   key: string;
}

export interface Download_Result {
   body: Buffer;
   contentType: string;
}

export interface Signed_Upload_Input {
   key: string;
   contentType: string;
   expiresInSeconds?: number;
}

export interface Signed_Upload_Result {
   provider: Provider_Type;
   bucket: string;
   key: string;
   uploadUrl: string;
   method: 'PUT';
   headers: Record<string, string>;
   token?: string;
   expiresInSeconds: number;
}

export interface Signed_Download_Input {
   key: string;
   fileName?: string;
   expiresInSeconds?: number;
}

export interface Signed_Download_Result {
   provider: Provider_Type;
   key: string;
   url: string;
   expiresInSeconds: number;
}

export interface Delete_Input {
   key: string;
}

export interface Health_Check_Result {
   provider: Provider_Type;
   bucket: string;
   region?: string;
   configured: boolean;
   ok: boolean;
   bucketMissing?: boolean;
   missingEnv: string[];
   message?: string;
}

export interface Ensure_Bucket_Result {
   created: boolean;
   bucket: string;
}

export interface Storage_Service {
   readonly provider: Provider_Type;
   readonly bucket: string;
   uploadObject: (input: Upload_Input) => Promise<Upload_Result>;
   downloadObject: (input: Download_Input) => Promise<Download_Result | null>;
   createSignedUploadUrl: (input: Signed_Upload_Input) => Promise<Signed_Upload_Result>;
   createSignedDownloadUrl: (input: Signed_Download_Input) => Promise<Signed_Download_Result>;
   deleteObject: (input: Delete_Input) => Promise<void>;
   checkHealth: () => Promise<Health_Check_Result>;
   ensureBucket?: () => Promise<Ensure_Bucket_Result>;
}

export interface Storage_Config_Summary {
   provider: Provider_Type;
   bucket: string;
   region?: string;
   configured: boolean;
   missingEnv: string[];
   maxFileSizeBytes: number;
}

export type Get_Storage_Service = (overrideProvider?: Provider_Type) => Storage_Service;
