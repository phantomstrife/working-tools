import { cx, tv } from 'tailwind-variants';

import css from './style.module.css';

const themes = {
   sidebar_panel: tv({
      base: [
         'fixed inset-0 right-auto flex flex-col w-70 bg-neutral-50 border-r border-utility-200 z-30',
         'transform transition-transform duration-300 ease-in-out',
         'lg:static lg:translate-x-0',
      ],
      variants: {
         isOpen: {
            true: 'translate-x-0',
            false: '-translate-x-full',
         },
      },
      defaultVariants: {
         isOpen: false,
      },
   }),
   navigation_items: tv({
      slots: {
         wrapper:
            'group flex items-center px-3 py-2 text-13 font-medium rounded-primary transition-colors',
         icon: 'mr-2.5 size-4 shrink-0',
      },
      variants: {
         active: {
            true: {
               wrapper: 'bg-neutral-900 text-neutral-50 font-semibold',
               icon: 'text-neutral-50',
            },
            false: {
               wrapper: 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950',
               icon: 'text-neutral-400 group-hover:text-neutral-700',
            },
         },
      },
      defaultVariants: {
         active: false,
      },
   }),
   locale_button: tv({
      base: 'px-2 py-1 text-11 font-bold uppercase rounded-[6px] transition-colors cursor-pointer',
      variants: {
         active: {
            true: 'bg-neutral-900 text-neutral-50',
            false: 'text-neutral-600 hover:text-neutral-950',
         },
      },
      defaultVariants: {
         active: false,
      },
   }),
};

export const useStyle = {
   root: {
      wrapper: cx('grid h-screen text-neutral-950 bg-neutral-100 overflow-hidden', css.root_wrapper),
   },
   sidebar: {
      wrapper: tv({
         base: [themes.sidebar_panel.base, css.sidebar_wrapper],
         variants: themes.sidebar_panel.variants,
         defaultVariants: themes.sidebar_panel.defaultVariants,
      }),
      header: {
         wrapper: 'flex shrink-0 items-center justify-between px-primary h-16 border-b border-utility-200',
      },
      logo: {
         wrapper: 'flex items-center gap-2.5 text-neutral-950 text-16 font-bold',
         badge: 'flex size-8 items-center justify-center text-14 font-bold text-neutral-50 bg-neutral-950 rounded-primary',
      },
      navigation: {
         scroll: 'flex flex-col gap-secondary p-primary overflow-y-auto flex-1',
         section: 'flex flex-col gap-1',
         title: 'px-2 mb-1 text-neutral-400 text-11 font-bold uppercase tracking-wider',
         items: themes.navigation_items,
      },
   },
   fixed_header: {
      wrapper: cx(
         'sticky top-0 z-20 flex items-center justify-between gap-primary px-primary sm:px-secondary w-full h-16 border-b border-utility-200 bg-neutral-50',
         css.fixed_header_wrapper,
      ),
      left: 'flex items-center gap-2.5 min-w-0',
      role_pill:
         'inline-flex items-center px-2.5 py-1 text-11 font-semibold text-primary-700 bg-primary-100 border border-primary-200 rounded-full',
      tool: {
         wrapper: 'flex items-center justify-end gap-2 sm:gap-3 shrink-0',
         locale_box: 'inline-flex items-center p-0.5 bg-neutral-100 border border-utility-300 rounded-primary',
         locale_button: themes.locale_button,
         divider: 'hidden sm:block h-6 w-px bg-utility-200',
      },
      user: {
         wrapper: 'relative',
         trigger: tv({
            base: 'flex items-center gap-2 px-2 py-1 rounded-full border transition-colors cursor-pointer',
            variants: {
               isOpen: {
                  true: 'bg-neutral-100 border-utility-300 ring-2 ring-primary-500/20',
                  false: 'bg-neutral-50 border-utility-200 hover:bg-neutral-100',
               },
            },
            defaultVariants: {
               isOpen: false,
            },
         }),
         initials:
            'flex size-7 items-center justify-center text-12 font-bold text-neutral-50 bg-neutral-900 rounded-full shrink-0',
         name_short: 'hidden sm:block max-w-36 text-13 font-medium text-neutral-900 truncate pr-1',
         dropdown:
            'absolute right-0 top-full mt-2 w-64 bg-neutral-50 border border-utility-200 rounded-secondary shadow-xl overflow-hidden z-40',
         dropdown_header: 'flex flex-col gap-0.5 px-primary py-3 bg-neutral-100/60 border-b border-utility-200',
         dropdown_name: 'text-13 font-bold text-neutral-950 truncate',
         dropdown_email: 'text-12 text-neutral-500 truncate',
         dropdown_role:
            'mt-1 inline-flex w-fit items-center px-2 py-0.5 text-10 font-bold uppercase tracking-wider text-primary-700 bg-primary-100 border border-primary-200 rounded-primary',
         dropdown_body: 'p-1.5',
         logout_button: tv({
            base: 'flex w-full items-center gap-x-2 px-3 py-2 text-13 font-semibold text-error-700 rounded-primary transition-colors cursor-pointer hover:bg-error-50',
            variants: {
               loading: {
                  true: 'opacity-50 pointer-events-none',
                  false: '',
               },
            },
            defaultVariants: {
               loading: false,
            },
         }),
         logout_icon: 'size-4 shrink-0',
      },
   },
   main_content: {
      wrapper: cx('flex-1 p-primary sm:p-secondary overflow-y-auto focus:outline-none', css.main_content_wrapper),
   },
   mobile: {
      overlay: 'fixed inset-0 bg-neutral-950/25 transition-opacity z-20 lg:hidden',
      open_menu:
         'flex items-center justify-center size-9 text-neutral-950 rounded-primary hover:bg-neutral-100 transition-colors cursor-pointer shrink-0 lg:hidden',
      close_menu: 'text-neutral-950 lg:hidden cursor-pointer',
   },
};
