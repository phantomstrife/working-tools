import {
   ALLOWED_IMAGE_MIME_TYPES,
   buildInvitationAssetStorageKey,
   buildInvitationCompanyPrefix,
   buildInvitationManifestKey,
   buildInvitationTemplateItemKey,
   buildLuckyDrawBackgroundPrefix,
   buildLuckyDrawBackgroundStorageKey,
   getActiveStorageProvider,
   getMissingEnvForProvider,
   inferContentTypeFromKey,
   readStorageEnv,
   sanitizeFileName,
   STORAGE_LIMITS,
} from './constants';
import { createS3StorageService } from './s3';
import { createSupabaseStorageService } from './supabase';

import type * as Types from './type';

export const getStorageService: Types.Get_Storage_Service = (overrideProvider) => {
   if (typeof window !== 'undefined') {
      throw new Error('Storage adapter cannot be instantiated in browser context.');
   }

   const provider = overrideProvider ?? getActiveStorageProvider();

   if (provider === 's3') {
      return createS3StorageService();
   }

   if (provider === 'supabase') {
      return createSupabaseStorageService();
   }

   throw new Error(`Unsupported STORAGE_PROVIDER "${String(provider)}". Expected "supabase" or "s3".`);
};

export function getStorageConfigSummary(): Types.Storage_Config_Summary {
   const env = readStorageEnv();
   const provider = env.rawProvider === 's3' ? 's3' : 'supabase';
   const missingEnv = getMissingEnvForProvider(provider);

   return {
      provider,
      bucket: provider === 's3' ? env.awsS3Bucket : env.supabaseBucket,
      region: provider === 's3' ? env.awsRegion : undefined,
      configured: missingEnv.length === 0,
      missingEnv,
      maxFileSizeBytes: STORAGE_LIMITS.MAX_FILE_SIZE_BYTES,
   };
}

export {
   ALLOWED_IMAGE_MIME_TYPES,
   buildInvitationAssetStorageKey,
   buildInvitationCompanyPrefix,
   buildInvitationManifestKey,
   buildInvitationTemplateItemKey,
   buildLuckyDrawBackgroundPrefix,
   buildLuckyDrawBackgroundStorageKey,
   getActiveStorageProvider,
   inferContentTypeFromKey,
   sanitizeFileName,
   STORAGE_LIMITS,
};
