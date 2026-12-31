import { useEffect } from 'react';

import { useTranslate } from '@admin-web/locale';
import { useDeepState } from '@admin-web/hooks/deep-state';

import type * as Types from './type';

export function useLogic(properties: Types.Properties) {
   const { company, onCompanyChange } = properties;

   const { translate } = useTranslate({
      prefix: 'features.company.info_card',
   });

   const [state, setState] = useDeepState<Types.State>({
      company,
   });

   useEffect(() => {
      setState({ company });
   }, [company, setState]);

   const handleCompanyUpdated = (updatedCompany: Types.Company) => {
      setState({ company: updatedCompany });
      onCompanyChange?.(updatedCompany);
   };

   return {
      state,
      func: {
         translate,
         handleCompanyUpdated,
      },
   };
}
