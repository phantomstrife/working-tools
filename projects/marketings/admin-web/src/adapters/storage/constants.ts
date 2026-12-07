import crypto from 'crypto';

import type * as Types from './type';

export const STORAGE_LIMITS = {
   MAX_FILE_SIZE_BYTES: 50 * 1024 * 1024,
   DIRECT_UPLOAD_MAX_BYTES: 10 * 1024 * 1024,
   DEFAULT_UPLOAD_URL_TTL_SECONDS: 300,
   DEFAULT_DOWNLOAD_URL_TTL_SECONDS: 900,
   SUPABASE_SIGNED_UPLOAD_TTL_SECONDS: 7200,
   MAX_FILENAME_LENGTH: 120,
   EXTERNAL_KEY_PREFIX: 'external:',
} as const;

export const BLOCKED_FILE_EXTENSIONS: readonly string[] = [
   '.exe',
   '.bat',
   '.cmd',
   '.sh',
   '.msi',
   '.dll',
   '.com',
   '.scr',
   '.js',
   '.mjs',
   '.cjs',
   '.html',
   '.htm',
   '.php',
] as const;

export const BLOCKED_MIME_TYPES: readonly string[] = [
   'text/html',
   'application/javascript',
   'text/javascript',
   'application/x-msdownload',
   'application/x-sh',
   'application/x-httpd-php',
] as const;

export function readStorageEnv() {
   const rawProvider = (process.env.STORAGE_PROVIDER ?? 'supabase').trim().toLowerCase();
   const provider: Types.Provider_Type = rawProvider === 's3' ? 's3' : 'supabase';

   return {
      rawProvider,
      provider,
      supabaseBucket: (process.env.SUPABASE_STORAGE_BUCKET ?? 'marketing-deliverables').trim(),
      supabaseUrl: (process.env.NEXT_PUBLIC_SUPABASE_URL ?? '').trim(),
      supabaseServiceRoleKey: (
         process.env.SUPABASE_SERVICE_ROLE_KEY ||
         process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY ||
         ''
      ).trim(),
      awsRegion: (process.env.AWS_REGION ?? 'ap-southeast-1').trim(),
      awsS3Bucket: (process.env.AWS_S3_BUCKET ?? '').trim(),
      awsAccessKeyId: (process.env.AWS_ACCESS_KEY_ID ?? '').trim(),
      awsSecretAccessKey: (process.env.AWS_SECRET_ACCESS_KEY ?? '').trim(),
      awsS3Endpoint: (process.env.AWS_S3_ENDPOINT ?? '').trim() || undefined,
      awsS3ForcePathStyle: (process.env.AWS_S3_FORCE_PATH_STYLE ?? '').trim().toLowerCase() === 'true',
   };
}

export function getActiveStorageProvider(): Types.Provider_Type {
   const env = readStorageEnv();

   if (env.rawProvider !== 'supabase' && env.rawProvider !== 's3') {
      throw new Error(`Unsupported STORAGE_PROVIDER "${env.rawProvider}". Expected "supabase" or "s3".`);
   }

   return env.provider;
}

export function getMissingEnvForProvider(provider: Types.Provider_Type): string[] {
   const env = readStorageEnv();
   const missing: string[] = [];

   if (provider === 'supabase') {
      if (!env.supabaseUrl) {
         missing.push('NEXT_PUBLIC_SUPABASE_URL');
      }
      if (!env.supabaseServiceRoleKey) {
         missing.push('SUPABASE_SERVICE_ROLE_KEY');
      }
      if (!env.supabaseBucket) {
         missing.push('SUPABASE_STORAGE_BUCKET');
      }
      return missing;
   }

   if (!env.awsRegion) {
      missing.push('AWS_REGION');
   }
   if (!env.awsS3Bucket) {
      missing.push('AWS_S3_BUCKET');
   }
   if (!env.awsAccessKeyId) {
      missing.push('AWS_ACCESS_KEY_ID');
   }
   if (!env.awsSecretAccessKey) {
      missing.push('AWS_SECRET_ACCESS_KEY');
   }

   return missing;
}

export function sanitizeFileName(rawFileName: string): string {
   const baseName = rawFileName.split(/[\\/]/).pop() ?? 'file';
   const lastDot = baseName.lastIndexOf('.');
   const rawStem = lastDot > 0 ? baseName.slice(0, lastDot) : baseName;
   const rawExt = lastDot > 0 ? baseName.slice(lastDot) : '';

   const cleanStem = rawStem
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .replace(/[^a-zA-Z0-9._-]+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, STORAGE_LIMITS.MAX_FILENAME_LENGTH - 16);

   const cleanExt = rawExt
      .toLowerCase()
      .replace(/[^a-z0-9.]/g, '')
      .slice(0, 16);

   return `${cleanStem || 'deliverable'}${cleanExt}`;
}

export function buildTaskAttachmentStorageKey(params: {
   teamId: string;
   taskId: string;
   fileName: string;
}): string {
   const safeName = sanitizeFileName(params.fileName);
   const uniqueId = crypto.randomUUID().slice(0, 8);
   const timestamp = Date.now();

   return `teams/${params.teamId}/tasks/${params.taskId}/${timestamp}-${uniqueId}-${safeName}`;
}

export function buildExternalAttachmentKey(): string {
   return `${STORAGE_LIMITS.EXTERNAL_KEY_PREFIX}${crypto.randomUUID()}`;
}

export function isExternalAttachmentKey(storageKey: string): boolean {
   return storageKey.startsWith(STORAGE_LIMITS.EXTERNAL_KEY_PREFIX);
}

export function validateAttachmentMeta(params: {
   fileName: string;
   mimeType?: string | null;
   fileSize?: number | null;
   maxBytes?: number;
}): { valid: true } | { valid: false; errorKey: string } {
   const trimmedName = params.fileName.trim();
   if (!trimmedName) {
      return { valid: false, errorKey: 'services.task_attachment.invalid_file_name' };
   }

   const lowerName = trimmedName.toLowerCase();
   if (BLOCKED_FILE_EXTENSIONS.some((ext) => lowerName.endsWith(ext))) {
      return { valid: false, errorKey: 'services.task_attachment.unsupported_file_type' };
   }

   const normalizedMime = (params.mimeType ?? '').trim().toLowerCase();
   if (normalizedMime && BLOCKED_MIME_TYPES.includes(normalizedMime)) {
      return { valid: false, errorKey: 'services.task_attachment.unsupported_file_type' };
   }

   const limit = params.maxBytes ?? STORAGE_LIMITS.MAX_FILE_SIZE_BYTES;
   if (typeof params.fileSize === 'number') {
      if (!Number.isFinite(params.fileSize) || params.fileSize <= 0) {
         return { valid: false, errorKey: 'services.task_attachment.empty_file' };
      }

      if (params.fileSize > limit) {
         return { valid: false, errorKey: 'services.task_attachment.file_too_large' };
      }
   }

   return { valid: true };
}
