import { useTranslate } from '@admin-web/locale';

import type * as Types from './type';

export function useLogic(properties: Types.Properties) {
   const { currentAccount, teams } = properties;

   const { translate } = useTranslate({
      prefix: 'features.member.home',
   });

   return {
      param: {
         fullName: currentAccount.account.full_name,
         teams,
      },
      func: {
         translate,
      },
   };
}
