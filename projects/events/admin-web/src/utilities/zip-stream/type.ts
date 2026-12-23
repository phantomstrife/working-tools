export type On_Chunk = (chunk: Uint8Array) => Promise<void> | void;

export interface Zip_Entry_Meta {
   nameBytes: Uint8Array;
   crc32: number;
   size: number;
   offset: number;
   dosTime: number;
   dosDate: number;
}

export interface Zip_Stream_Writer {
   addFile: (fileName: string, data: Uint8Array) => Promise<void>;
   finalize: () => Promise<void>;
   getBytesWritten: () => number;
   getFileCount: () => number;
}
