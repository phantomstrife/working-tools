import {
   DeleteObjectCommand,
   GetObjectCommand,
   HeadBucketCommand,
   PutObjectCommand,
   S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

import { trycatchAsync } from '@admin-web/utilities/trycatch';

import {
   getMissingEnvForProvider,
   inferContentTypeFromKey,
   readStorageEnv,
   sanitizeFileName,
   STORAGE_LIMITS,
} from './constants';

import type * as Types from './type';

function buildContentDisposition(fileName?: string): string | undefined {
   if (!fileName) {
      return undefined;
   }

   const asciiSafe = sanitizeFileName(fileName).replace(/"/g, '');
   const encoded = encodeURIComponent(fileName);
   return `attachment; filename="${asciiSafe}"; filename*=UTF-8''${encoded}`;
}

export function createS3StorageService(): Types.Storage_Service {
   const env = readStorageEnv();
   const bucket = env.awsS3Bucket;
   const region = env.awsRegion;

   let cachedClient: S3Client | null = null;

   const getClient = () => {
      const missingEnv = getMissingEnvForProvider('s3');
      if (missingEnv.length > 0) {
         throw new Error(`Missing AWS S3 configuration: ${missingEnv.join(', ')}`);
      }

      if (!cachedClient) {
         cachedClient = new S3Client({
            region,
            endpoint: env.awsS3Endpoint,
            forcePathStyle: env.awsS3ForcePathStyle,
            credentials: {
               accessKeyId: env.awsAccessKeyId,
               secretAccessKey: env.awsSecretAccessKey,
            },
         });
      }

      return cachedClient;
   };

   return {
      provider: 's3',
      bucket,

      async uploadObject(input) {
         const client = getClient();

         await client.send(
            new PutObjectCommand({
               Bucket: bucket,
               Key: input.key,
               Body: input.body,
               ContentType: input.contentType || inferContentTypeFromKey(input.key),
               CacheControl: input.cacheControl ?? 'max-age=3600',
            }),
         );

         return {
            provider: 's3',
            bucket,
            key: input.key,
         };
      },

      async downloadObject(input) {
         const client = getClient();

         try {
            const output = await client.send(
               new GetObjectCommand({
                  Bucket: bucket,
                  Key: input.key,
               }),
            );

            if (!output.Body) {
               return null;
            }

            const bytes = await output.Body.transformToByteArray();

            return {
               body: Buffer.from(bytes),
               contentType: output.ContentType || inferContentTypeFromKey(input.key),
            };
         } catch (error) {
            const errName = error instanceof Error ? error.name : '';
            const errMsg = error instanceof Error ? error.message.toLowerCase() : '';
            if (errName === 'NoSuchKey' || errName === 'NotFound' || errMsg.includes('nosuchkey')) {
               return null;
            }

            throw error;
         }
      },

      async createSignedUploadUrl(input) {
         const client = getClient();
         const expiresInSeconds = input.expiresInSeconds ?? STORAGE_LIMITS.DEFAULT_UPLOAD_URL_TTL_SECONDS;
         const contentType = input.contentType || 'application/octet-stream';

         const command = new PutObjectCommand({
            Bucket: bucket,
            Key: input.key,
            ContentType: contentType,
         });

         const uploadUrl = await getSignedUrl(client, command, {
            expiresIn: expiresInSeconds,
         });

         return {
            provider: 's3',
            bucket,
            key: input.key,
            uploadUrl,
            method: 'PUT',
            headers: {
               'Content-Type': contentType,
            },
            expiresInSeconds,
         };
      },

      async createSignedDownloadUrl(input) {
         const client = getClient();
         const expiresInSeconds = input.expiresInSeconds ?? STORAGE_LIMITS.DEFAULT_DOWNLOAD_URL_TTL_SECONDS;

         const command = new GetObjectCommand({
            Bucket: bucket,
            Key: input.key,
            ResponseContentDisposition: buildContentDisposition(input.fileName),
         });

         const url = await getSignedUrl(client, command, {
            expiresIn: expiresInSeconds,
         });

         return {
            provider: 's3',
            key: input.key,
            url,
            expiresInSeconds,
         };
      },

      async deleteObject(input) {
         const client = getClient();

         await client.send(
            new DeleteObjectCommand({
               Bucket: bucket,
               Key: input.key,
            }),
         );
      },

      async checkHealth() {
         const missingEnv = getMissingEnvForProvider('s3');
         if (missingEnv.length > 0) {
            return {
               provider: 's3',
               bucket,
               region,
               configured: false,
               ok: false,
               missingEnv,
               message: `Missing environment variables: ${missingEnv.join(', ')}`,
            };
         }

         const probe = await trycatchAsync(async () => {
            const client = getClient();
            await client.send(
               new HeadBucketCommand({
                  Bucket: bucket,
               }),
            );
         });

         if (probe.error) {
            const message = probe.message || 'Failed to reach S3 bucket.';
            const notFound = message.toLowerCase().includes('notfound') || message.includes('404');

            return {
               provider: 's3',
               bucket,
               region,
               configured: true,
               ok: false,
               bucketMissing: notFound,
               missingEnv: [],
               message,
            };
         }

         return {
            provider: 's3',
            bucket,
            region,
            configured: true,
            ok: true,
            bucketMissing: false,
            missingEnv: [],
         };
      },
   };
}
