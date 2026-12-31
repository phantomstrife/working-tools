import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';

import { useTranslate } from '@admin-web/locale';
import { ROUTE } from '@admin-web/routes/constants';
import { useStoreAdminWorkspace } from '@admin-web/stores/admin-workspace';

import type * as Types from './type';

export function useLogic(properties: Types.Properties) {
   const { currentCompanyId, companies } = properties;
   const router = useRouter();
   const [search, setSearch] = useState('');

   const setWorkspace = useStoreAdminWorkspace((s) => s.setWorkspace);
   const resetWorkspace = useStoreAdminWorkspace((s) => s.resetWorkspace);

   const { translate } = useTranslate({
      prefix: 'features.company.selector',
   });

   useEffect(() => {
      if (!currentCompanyId) {
         setWorkspace({
            mode: 'SUPER_ADMIN_DIRECTORY',
            companies,
            isSuperAdmin: true,
         });

         return () => {
            resetWorkspace();
         };
      }
   }, [companies, currentCompanyId, resetWorkspace, setWorkspace]);

   const filteredCompanies = useMemo(() => {
      const q = search.trim().toLowerCase();
      if (!q) {
         return companies;
      }

      return companies.filter((item) =>
         [item.name, item.industry, item.tax_code]
            .filter(Boolean)
            .join(' ')
            .toLowerCase()
            .includes(q),
      );
   }, [companies, search]);

   const handleSelectCompany = (companyId: string) => {
      if (companyId && companyId !== currentCompanyId) {
         router.push(ROUTE.ADMIN.HOME(companyId));
      }
   };

   return {
      param: {
         currentCompanyId,
         companies,
         filteredCompanies,
         search,
      },
      func: {
         translate,
         setSearch,
         handleSelectCompany,
      },
   };
}
