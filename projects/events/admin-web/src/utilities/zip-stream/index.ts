import type * as Types from './type';

const CRC32_TABLE = (() => {
   const table = new Uint32Array(256);

   for (let i = 0; i < 256; i += 1) {
      let crc = i;
      for (let bit = 0; bit < 8; bit += 1) {
         crc = (crc & 1) !== 0 ? 0xedb88320 ^ (crc >>> 1) : crc >>> 1;
      }
      table[i] = crc >>> 0;
   }

   return table;
})();

export const computeCrc32 = (bytes: Uint8Array): number => {
   let crc = 0xffffffff;

   for (let i = 0; i < bytes.length; i += 1) {
      crc = CRC32_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
   }

   return (crc ^ 0xffffffff) >>> 0;
};

const getDosDateTime = (date = new Date()): { dosTime: number; dosDate: number } => {
   const year = Math.max(1980, date.getFullYear());
   const month = date.getMonth() + 1;
   const day = date.getDate();
   const hours = date.getHours();
   const minutes = date.getMinutes();
   const seconds = Math.floor(date.getSeconds() / 2);

   const dosTime = (hours << 11) | (minutes << 5) | seconds;
   const dosDate = ((year - 1980) << 9) | (month << 5) | day;

   return { dosTime, dosDate };
};

/**
 * Streaming PKZIP writer using STORE (method 0 — zero re-compression overhead for JPEG/PNG)
 * and UTF-8 filename flag (0x0800). Writes each file immediately to `onChunk` so file bytes
 * can be garbage-collected right after writing.
 */
export const createZipStreamWriter = (onChunk: Types.On_Chunk): Types.Zip_Stream_Writer => {
   const encoder = new TextEncoder();
   const entries: Types.Zip_Entry_Meta[] = [];
   let offset = 0;
   let finalized = false;

   const emit = async (chunk: Uint8Array) => {
      await onChunk(chunk);
      offset += chunk.byteLength;
   };

   const addFile = async (fileName: string, data: Uint8Array) => {
      if (finalized) {
         throw new Error('Cannot add files to a finalized ZIP stream.');
      }

      const nameBytes = encoder.encode(fileName);
      const crc32 = computeCrc32(data);
      const size = data.byteLength;
      const entryOffset = offset;
      const { dosTime, dosDate } = getDosDateTime();

      const localHeader = new Uint8Array(30 + nameBytes.byteLength);
      const view = new DataView(localHeader.buffer);

      view.setUint32(0, 0x04034b50, true); // Local file header signature
      view.setUint16(4, 20, true); // Version needed to extract (2.0)
      view.setUint16(6, 0x0800, true); // General purpose bit flag: UTF-8 filenames
      view.setUint16(8, 0, true); // Compression method: 0 (STORE)
      view.setUint16(10, dosTime, true);
      view.setUint16(12, dosDate, true);
      view.setUint32(14, crc32, true);
      view.setUint32(18, size, true); // Compressed size
      view.setUint32(22, size, true); // Uncompressed size
      view.setUint16(26, nameBytes.byteLength, true); // File name length
      view.setUint16(28, 0, true); // Extra field length
      localHeader.set(nameBytes, 30);

      await emit(localHeader);
      await emit(data);

      entries.push({
         nameBytes,
         crc32,
         size,
         offset: entryOffset,
         dosTime,
         dosDate,
      });
   };

   const finalize = async () => {
      if (finalized) {
         return;
      }
      finalized = true;

      const centralDirOffset = offset;
      let centralDirSize = 0;

      for (const entry of entries) {
         const header = new Uint8Array(46 + entry.nameBytes.byteLength);
         const view = new DataView(header.buffer);

         view.setUint32(0, 0x02014b50, true); // Central directory file header signature
         view.setUint16(4, 20, true); // Version made by
         view.setUint16(6, 20, true); // Version needed to extract
         view.setUint16(8, 0x0800, true); // UTF-8 flag
         view.setUint16(10, 0, true); // STORE
         view.setUint16(12, entry.dosTime, true);
         view.setUint16(14, entry.dosDate, true);
         view.setUint32(16, entry.crc32, true);
         view.setUint32(20, entry.size, true);
         view.setUint32(24, entry.size, true);
         view.setUint16(28, entry.nameBytes.byteLength, true);
         view.setUint16(30, 0, true); // Extra length
         view.setUint16(32, 0, true); // Comment length
         view.setUint16(34, 0, true); // Disk number start
         view.setUint16(36, 0, true); // Internal file attributes
         view.setUint32(38, 0, true); // External file attributes
         view.setUint32(42, entry.offset, true); // Relative offset of local header
         header.set(entry.nameBytes, 46);

         await emit(header);
         centralDirSize += header.byteLength;
      }

      const eocd = new Uint8Array(22);
      const eocdView = new DataView(eocd.buffer);

      eocdView.setUint32(0, 0x06054b50, true); // End of central directory signature
      eocdView.setUint16(4, 0, true); // Number of this disk
      eocdView.setUint16(6, 0, true); // Disk where central directory starts
      eocdView.setUint16(8, entries.length, true); // Entries on this disk
      eocdView.setUint16(10, entries.length, true); // Total entries
      eocdView.setUint32(12, centralDirSize, true);
      eocdView.setUint32(16, centralDirOffset, true);
      eocdView.setUint16(20, 0, true); // Comment length

      await emit(eocd);
   };

   return {
      addFile,
      finalize,
      getBytesWritten: () => offset,
      getFileCount: () => entries.length,
   };
};
