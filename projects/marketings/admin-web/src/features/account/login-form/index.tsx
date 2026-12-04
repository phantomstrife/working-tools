'use client';

import { Layers, Lock, Mail } from 'lucide-react';

import { useLogic } from './use-logic';
import { useStyle } from './use-style';

export const PageAuthorizeLogin: AdminWeb.Router.Page = () => {
   const { state, func } = useLogic();
   const { root, top, error, form, tool } = useStyle;

   return (
      <form
         className={root.wrapper}
         onSubmit={func.handleLogin}
      >
         <div className={top.wrapper}>
            <div className={top.icon}>
               <Layers size={22} />
            </div>
            <span className={top.header}>{func.translate('features.authorize.login_form.title')}</span>
            <span className={top.description}>{func.translate('features.authorize.login_form.description')}</span>
         </div>

         <div className={form.wrapper}>
            <div className={form.input.wrapper}>
               <Mail size={16} />
               <input
                  id="email"
                  type="email"
                  required
                  className={form.input.field}
                  value={state.email}
                  placeholder={func.translate('features.authorize.login_form.email_placeholder')}
                  onChange={(event) => func.setState(event.target.value, 'email')}
                  disabled={state.loading}
               />
            </div>
            <div className={form.input.wrapper}>
               <Lock size={16} />
               <input
                  id="password"
                  type="password"
                  required
                  className={form.input.field}
                  value={state.password}
                  placeholder={func.translate('features.authorize.login_form.password_placeholder')}
                  onChange={(event) => func.setState(event.target.value, 'password')}
                  disabled={state.loading}
               />
            </div>
         </div>

         {state.error && (
            <p
               className={error.wrapper}
               role="alert"
            >
               {state.error}
            </p>
         )}

         <div className={tool.wrapper}>
            <button
               type="submit"
               className={tool.button({ loading: state.loading })}
               disabled={state.loading}
            >
               {func.translate(`features.authorize.login_form.loading_${state.loading}`)}
            </button>
         </div>
      </form>
   );
};
