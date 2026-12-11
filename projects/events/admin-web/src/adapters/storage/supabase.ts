import { getAdminClient } from '@admin-web/adapters/supabase/admin';

import {
   getMissingEnvForProvider,
   inferContentTypeFromKey,
   readStorageEnv,
   STORAGE_LIMITS,
} from './constants';

import type * as Types from './type';

export function createSupabaseStorageService(): Types.Storage_Service {
   const env = readStorageEnv();
   const bucket = env.supabaseBucket;

   let bucketVerified = false;

   const assertConfigured = () => {
      const missingEnv = getMissingEnvForProvider('supabase');
      if (missingEnv.length > 0) {
         throw new Error(`Missing Supabase Storage configuration: ${missingEnv.join(', ')}`);
      }
   };

   const ensureBucketReady = async (): Promise<Types.Ensure_Bucket_Result> => {
      assertConfigured();

      if (bucketVerified) {
         return {
            created: false,
            bucket,
         };
      }

      const admin = getAdminClient();
      const existing = await admin.storage.getBucket(bucket);

      if (!existing.error && existing.data) {
         bucketVerified = true;
         return {
            created: false,
            bucket: existing.data.name,
         };
      }

      const created = await admin.storage.createBucket(bucket, {
         public: false,
         fileSizeLimit: STORAGE_LIMITS.MAX_FILE_SIZE_BYTES,
      });

      if (created.error && !created.error.message.toLowerCase().includes('already exists')) {
         throw new Error(created.error.message || 'Failed to create Supabase Storage bucket.');
      }

      bucketVerified = true;

      return {
         created: true,
         bucket,
      };
   };

   return {
      provider: 'supabase',
      bucket,

      async uploadObject(input) {
         await ensureBucketReady();
         const admin = getAdminClient();

         const upload = await admin.storage.from(bucket).upload(input.key, input.body, {
            contentType: input.contentType || inferContentTypeFromKey(input.key),
            cacheControl: input.cacheControl ?? '3600',
            upsert: Boolean(input.upsert),
         });

         if (upload.error) {
            throw new Error(upload.error.message || 'Failed to upload file to Supabase Storage.');
         }

         return {
            provider: 'supabase',
            bucket,
            key: upload.data.path,
         };
      },

      async downloadObject(input) {
         await ensureBucketReady();
         const admin = getAdminClient();

         const downloaded = await admin.storage.from(bucket).download(input.key);

         if (downloaded.error || !downloaded.data) {
            const msg = (downloaded.error?.message ?? '').toLowerCase();
            if (
               msg.includes('not found') ||
               msg.includes('object not found') ||
               msg.includes('404') ||
               msg === ''
            ) {
               return null;
            }

            throw new Error(downloaded.error?.message || 'Failed to download object from Supabase Storage.');
         }

         const arrayBuffer = await downloaded.data.arrayBuffer();
         const contentType = downloaded.data.type || inferContentTypeFromKey(input.key);

         return {
            body: Buffer.from(arrayBuffer),
            contentType,
         };
      },

      async createSignedUploadUrl(input) {
         await ensureBucketReady();
         const admin = getAdminClient();

         const signed = await admin.storage.from(bucket).createSignedUploadUrl(input.key);

         if (signed.error || !signed.data) {
            throw new Error(signed.error?.message || 'Failed to create Supabase signed upload URL.');
         }

         return {
            provider: 'supabase',
            bucket,
            key: signed.data.path,
            uploadUrl: signed.data.signedUrl,
            method: 'PUT',
            headers: {
               'Content-Type': input.contentType || 'application/octet-stream',
            },
            token: signed.data.token,
            expiresInSeconds: STORAGE_LIMITS.SUPABASE_SIGNED_UPLOAD_TTL_SECONDS,
         };
      },

      async createSignedDownloadUrl(input) {
         await ensureBucketReady();
         const admin = getAdminClient();
         const expiresInSeconds = input.expiresInSeconds ?? STORAGE_LIMITS.DEFAULT_DOWNLOAD_URL_TTL_SECONDS;

         const signed = await admin.storage
            .from(bucket)
            .createSignedUrl(input.key, expiresInSeconds, input.fileName ? { download: input.fileName } : undefined);

         if (signed.error || !signed.data) {
            throw new Error(signed.error?.message || 'Failed to create Supabase signed download URL.');
         }

         return {
            provider: 'supabase',
            key: input.key,
            url: signed.data.signedUrl,
            expiresInSeconds,
         };
      },

      async deleteObject(input) {
         await ensureBucketReady();
         const admin = getAdminClient();

         const removed = await admin.storage.from(bucket).remove([input.key]);

         if (removed.error) {
            throw new Error(removed.error.message || 'Failed to delete object from Supabase Storage.');
         }
      },

      async checkHealth() {
         const missingEnv = getMissingEnvForProvider('supabase');
         if (missingEnv.length > 0) {
            return {
               provider: 'supabase',
               bucket,
               configured: false,
               ok: false,
               missingEnv,
               message: `Missing environment variables: ${missingEnv.join(', ')}`,
            };
         }

         const admin = getAdminClient();
         const bucketInfo = await admin.storage.getBucket(bucket);

         if (bucketInfo.error) {
            const notFound =
               bucketInfo.error.message.toLowerCase().includes('not found') ||
               bucketInfo.error.message.toLowerCase().includes('does not exist');

            return {
               provider: 'supabase',
               bucket,
               configured: true,
               ok: false,
               bucketMissing: notFound,
               missingEnv: [],
               message: bucketInfo.error.message,
            };
         }

         return {
            provider: 'supabase',
            bucket: bucketInfo.data.name,
            configured: true,
            ok: true,
            bucketMissing: false,
            missingEnv: [],
         };
      },

      ensureBucket: ensureBucketReady,
   };
}
