import { useRouter } from 'next/navigation';

import { useDeepState } from '@admin-web/hooks/deep-state';
import { useTranslate } from '@admin-web/locale';
import { getDefaultRouteForRole } from '@admin-web/routes/constants';
import { useServicesAccountLogin } from '@admin-web/services/account/login';

import type * as Types from './type';

export function useLogic() {
   const router = useRouter();

   const { translate } = useTranslate({
      prefix: '',
   });

   const [state, setState] = useDeepState<Types.State>({
      email: '',
      password: '',
      loading: false,
      error: '',
   });

   async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
      event.preventDefault();

      setState({
         loading: true,
         error: '',
      });

      const serviceAccountLogin = await useServicesAccountLogin({
         email: state.email,
         password: state.password,
      });

      if (serviceAccountLogin.error) {
         setState({
            error: translate(serviceAccountLogin.message),
            loading: false,
         });
         return;
      }

      router.replace(getDefaultRouteForRole(serviceAccountLogin.data.role));
      router.refresh();
   }

   return {
      state,
      func: {
         translate,
         setState,
         handleLogin,
      },
   };
}
