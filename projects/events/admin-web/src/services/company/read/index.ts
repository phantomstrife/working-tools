'use server';

import { getServerClient } from '@admin-web/adapters/supabase/server';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

const COMPANY_COLUMNS = [
   'id',
   'name',
   'tax_code',
   'industry',
   'contact_person',
   'contact_email',
   'contact_phone',
   'address',
   'logo_url',
   'status',
   'created_at',
   'updated_at',
   //
].join(', ');

export const useServicesCompanyRead: Types.Service = async (request) => {
   const { id } = request;

   const result = await trycatchAsync(async () => {
      const supabase = await getServerClient();
      const company = await supabase
         .from('companies')
         .select(COMPANY_COLUMNS)
         .eq('id', id)
         .single<Types.Company>();

      if (!company.data) {
         throw new Error('services.company.not_found');
      }

      return {
         company: company.data,
      };
   });

   return result;
};
