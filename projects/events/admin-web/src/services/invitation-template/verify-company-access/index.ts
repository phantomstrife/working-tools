import { useServicesUserRead } from '@admin-web/services/user/read/server';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const verifyInvitationCompanyAccess: Types.Service = async (request) => {
   const companyId = request.companyId.trim();

   return trycatchAsync(async () => {
      if (!UUID_REGEX.test(companyId)) {
         throw new Error('services.company.not_found');
      }

      const serviceUserRead = await useServicesUserRead();

      if (serviceUserRead.error) {
         throw new Error(serviceUserRead.message);
      }

      const { role, companyId: userCompanyId } = serviceUserRead.data;

      if (role !== 'SUPER_ADMIN' && role !== 'ADMIN') {
         throw new Error('services.user.access_denied');
      }

      if (role === 'ADMIN' && userCompanyId !== companyId) {
         throw new Error('services.user.access_denied');
      }

      return {
         role,
         companyId,
      };
   });
};
