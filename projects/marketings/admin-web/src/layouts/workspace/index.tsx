'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { LogOut, Menu, X } from 'lucide-react';

import { useLogic } from './use-logic';
import { useStyle } from './use-style';

import type * as Types from './type';

export const LayoutWorkspace: AdminWeb.Component<Types.Properties> = (properties) => {
   const { currentAccount, children } = properties;
   const userMenuRef = useRef<HTMLDivElement>(null);

   const { param, func } = useLogic(currentAccount, userMenuRef);
   const { root, mobile, sidebar, fixed_header, main_content } = useStyle;

   return (
      <div className={root.wrapper}>
         <aside className={sidebar.wrapper({ isOpen: param.isSidebarOpen })}>
            <div className={sidebar.header.wrapper}>
               <div className={sidebar.logo.wrapper}>
                  <div className={sidebar.logo.badge}>M</div>
                  <span>{func.translate('brand_title')}</span>
               </div>
               <button
                  type="button"
                  aria-label="Close sidebar"
                  className={mobile.close_menu}
                  onClick={() => func.setIsSidebarOpen(false)}
               >
                  <X size={20} />
               </button>
            </div>

            <nav className={sidebar.navigation.scroll}>
               {param.workspaceItems.length > 0 && (
                  <div className={sidebar.navigation.section}>
                     <div className={sidebar.navigation.title}>{func.translate('sections.workspace')}</div>
                     {param.workspaceItems.map((item) => {
                        const { wrapper, icon } = sidebar.navigation.items({ active: item.active });
                        const IconComponent = item.Icon;

                        return (
                           <Link
                              key={item.key}
                              href={item.href}
                              className={wrapper()}
                              onClick={func.handleCloseSidebar}
                           >
                              <IconComponent className={icon()} />
                              <span>{func.translate(`nav.${item.key}`)}</span>
                           </Link>
                        );
                     })}
                  </div>
               )}

               {param.adminItems.length > 0 && (
                  <div className={sidebar.navigation.section}>
                     <div className={sidebar.navigation.title}>{func.translate('sections.admin')}</div>
                     {param.adminItems.map((item) => {
                        const { wrapper, icon } = sidebar.navigation.items({ active: item.active });
                        const IconComponent = item.Icon;

                        return (
                           <Link
                              key={item.key}
                              href={item.href}
                              className={wrapper()}
                              onClick={func.handleCloseSidebar}
                           >
                              <IconComponent className={icon()} />
                              <span>{func.translate(`nav.${item.key}`)}</span>
                           </Link>
                        );
                     })}
                  </div>
               )}
            </nav>
         </aside>

         {param.isSidebarOpen && (
            <div
               className={mobile.overlay}
               onClick={() => func.setIsSidebarOpen(false)}
            />
         )}

         <header className={fixed_header.wrapper}>
            <div className={fixed_header.left}>
               <button
                  type="button"
                  aria-label="Open menu"
                  className={mobile.open_menu}
                  onClick={() => func.setIsSidebarOpen(true)}
               >
                  <Menu size={20} />
               </button>
               <span className={fixed_header.role_pill}>
                  {func.translateRoot(`common.roles.${currentAccount.role}`)}
               </span>
            </div>

            <div className={fixed_header.tool.wrapper}>
               <div
                  className={fixed_header.tool.locale_box}
                  role="group"
                  aria-label={func.translate('locale_switch')}
               >
                  <button
                     type="button"
                     className={fixed_header.tool.locale_button({ active: param.locale === 'vi' })}
                     onClick={() => func.setLocale('vi')}
                  >
                     VI
                  </button>
                  <button
                     type="button"
                     className={fixed_header.tool.locale_button({ active: param.locale === 'en' })}
                     onClick={() => func.setLocale('en')}
                  >
                     EN
                  </button>
               </div>

               <div
                  className={fixed_header.tool.divider}
                  aria-hidden="true"
               />

               <div
                  ref={userMenuRef}
                  className={fixed_header.user.wrapper}
               >
                  <button
                     type="button"
                     onClick={func.handleToggleUserMenu}
                     aria-expanded={param.isUserMenuOpen}
                     aria-haspopup="menu"
                     className={fixed_header.user.trigger({ isOpen: param.isUserMenuOpen })}
                  >
                     <span className={fixed_header.user.initials}>{param.initials}</span>
                     <span className={fixed_header.user.name_short}>{currentAccount.account.full_name}</span>
                  </button>

                  {param.isUserMenuOpen && (
                     <div
                        role="menu"
                        className={fixed_header.user.dropdown}
                     >
                        <div className={fixed_header.user.dropdown_header}>
                           <span className={fixed_header.user.dropdown_name}>
                              {currentAccount.account.full_name}
                           </span>
                           <span className={fixed_header.user.dropdown_email}>{currentAccount.account.email}</span>
                           <span className={fixed_header.user.dropdown_role}>
                              {func.translateRoot(`common.roles.${currentAccount.role}`)}
                           </span>
                        </div>
                        <div className={fixed_header.user.dropdown_body}>
                           <button
                              type="button"
                              role="menuitem"
                              onClick={() => void func.handleLogout()}
                              disabled={param.isLoggingOut}
                              className={fixed_header.user.logout_button({ loading: param.isLoggingOut })}
                           >
                              <LogOut className={fixed_header.user.logout_icon} />
                              {func.translate(param.isLoggingOut ? 'logout.loading' : 'logout.label')}
                           </button>
                        </div>
                     </div>
                  )}
               </div>
            </div>
         </header>

         <main
            className={main_content.wrapper}
            role="main"
         >
            {children}
         </main>
      </div>
   );
};
