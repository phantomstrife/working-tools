'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { LogOut, Menu, X } from 'lucide-react';

import { AppVersionTag } from '@admin-web/components/app-version-tag';

import { ContextSwitcher } from './context-switcher';
import { useLogic } from './use-logic';
import { useStyle } from './use-style';

export const LayoutAdmin: AdminWeb.Router.Layout = (properties) => {
   const { children } = properties;
   const userMenuRef = useRef<HTMLDivElement>(null);

   const { param, func } = useLogic(userMenuRef);
   const { root, mobile, sidebar, header, main } = useStyle;

   const renderNav = (onNavigate?: () => void) => (
      <nav
         aria-label={func.translate('navigation.title')}
         className={sidebar.nav}
      >
         <p className={sidebar.nav_label}>{func.translate('navigation.title')}</p>
         {param.navItems.map((item) => {
            const { wrapper, icon } = sidebar.nav_item({ active: item.active });

            return (
               <Link
                  key={item.key}
                  href={item.href}
                  aria-current={item.active ? 'page' : undefined}
                  onClick={onNavigate}
                  className={wrapper()}
               >
                  <item.icon
                     className={icon()}
                     aria-hidden
                  />
                  <span>{func.translate(item.labelKey)}</span>
               </Link>
            );
         })}
      </nav>
   );

   return (
      <div className={root.wrapper}>
         {/* Desktop Sidebar */}
         <aside className={sidebar.desktop}>
            <div className={sidebar.top}>
               <div className={sidebar.brand_row}>
                  <Link
                     href={param.dashboardHref}
                     className={sidebar.brand_link}
                  >
                     <span className={sidebar.brand_mark}>E</span>
                     <span className={sidebar.brand_title}>Event Tools</span>
                  </Link>
               </div>
               {renderNav()}
            </div>
            <div className={sidebar.footer}>
               <AppVersionTag />
            </div>
         </aside>

         {/* Mobile Backdrop & Drawer */}
         {param.isSidebarOpen && (
            <div
               className={mobile.overlay}
               onClick={() => func.setIsSidebarOpen(false)}
            />
         )}

         <aside
            className={sidebar.mobile({ isOpen: param.isSidebarOpen })}
            aria-hidden={!param.isSidebarOpen}
         >
            <div className={sidebar.top}>
               <div className={sidebar.brand_row}>
                  <Link
                     href={param.dashboardHref}
                     onClick={() => func.setIsSidebarOpen(false)}
                     className={sidebar.brand_link}
                  >
                     <span className={sidebar.brand_mark}>E</span>
                     <span className={sidebar.brand_title}>Event Tools</span>
                  </Link>
                  <button
                     type="button"
                     aria-label="Đóng menu"
                     className={mobile.close_btn}
                     onClick={() => func.setIsSidebarOpen(false)}
                  >
                     <X className="size-4" />
                  </button>
               </div>
               {renderNav(() => func.setIsSidebarOpen(false))}
            </div>
            <div className={sidebar.footer}>
               <AppVersionTag />
            </div>
         </aside>

         {/* Main Content Area */}
         <div className={root.body_column}>
            <header className={header.wrapper}>
               <button
                  type="button"
                  aria-label="Mở menu"
                  className={mobile.open_btn}
                  onClick={() => func.setIsSidebarOpen(true)}
               >
                  <Menu className="size-5" />
               </button>

               <div className={header.context_slot}>
                  <ContextSwitcher />
               </div>

               <div className={header.tools}>
                  <div
                     ref={userMenuRef}
                     className={header.user.wrapper}
                  >
                     <button
                        type="button"
                        onClick={func.handleToggleUserMenu}
                        aria-expanded={param.isUserMenuOpen}
                        aria-haspopup="menu"
                        aria-label="Tài khoản"
                        className={header.user.trigger({ isOpen: param.isUserMenuOpen })}
                     >
                        <span className={header.user.initials}>{param.initials}</span>
                     </button>

                     {param.isUserMenuOpen && (
                        <div
                           role="menu"
                           className={header.user.dropdown}
                        >
                           {param.account && (
                              <div className={header.user.dropdown_header}>
                                 <span className={header.user.dropdown_name}>
                                    {param.account.full_name}
                                 </span>
                                 <span className={header.user.dropdown_email}>
                                    {param.account.email}
                                 </span>
                                 <span className={header.user.dropdown_role}>
                                    {func.translate(`roles.${param.account.role}`)}
                                 </span>
                              </div>
                           )}
                           <div className={header.user.dropdown_body}>
                              <button
                                 type="button"
                                 role="menuitem"
                                 onClick={func.handleLogout}
                                 disabled={param.isLoggingOut}
                                 className={header.user.logout_button({ loading: param.isLoggingOut })}
                              >
                                 <LogOut className={header.user.logout_icon} />
                                 {func.translate(param.isLoggingOut ? 'logout.loading' : 'logout.label')}
                              </button>
                           </div>
                        </div>
                     )}
                  </div>
               </div>
            </header>

            <main
               className={main.wrapper}
               role="main"
            >
               {children}
            </main>
         </div>
      </div>
   );
};
