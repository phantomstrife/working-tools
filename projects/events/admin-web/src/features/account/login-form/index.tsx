'use client';

import { LockIcon, MailIcon } from 'lucide-react';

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
            <div className={top.brand_badge}>E</div>
            <h1 className={top.header}>{func.translate('features.authorize.login_form.title')}</h1>
            <p className={top.description}>{func.translate('features.authorize.login_form.description')}</p>
         </div>

         <div className={form.wrapper}>
            <div className={form.field}>
               <label
                  htmlFor="email"
                  className={form.label}
               >
                  {func.translate('features.authorize.login_form.email_placeholder')}
               </label>
               <div className={form.input.wrapper}>
                  <MailIcon className={form.input.icon} />
                  <input
                     type="email"
                     id="email"
                     className={form.input.field}
                     value={state.email}
                     placeholder="admin@company.com"
                     onChange={(e) => func.setState(e.target.value, 'email')}
                     disabled={state.loading}
                  />
               </div>
            </div>

            <div className={form.field}>
               <label
                  htmlFor="password"
                  className={form.label}
               >
                  {func.translate('features.authorize.login_form.password_placeholder')}
               </label>
               <div className={form.input.wrapper}>
                  <LockIcon className={form.input.icon} />
                  <input
                     type="password"
                     id="password"
                     className={form.input.field}
                     value={state.password}
                     placeholder="••••••••"
                     onChange={(e) => func.setState(e.target.value, 'password')}
                     disabled={state.loading}
                  />
               </div>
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
