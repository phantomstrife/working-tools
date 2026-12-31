import { tv } from 'tailwind-variants';

const themes = {
   mobile_drawer: tv({
      base: [
         'fixed inset-y-0 left-0 z-40 flex w-64 flex-col justify-between border-r border-sidebar-border bg-sidebar px-3 py-4 shadow-xl',
         'transform transition-transform duration-200 ease-out lg:hidden',
      ],
      variants: {
         isOpen: {
            true: 'translate-x-0',
            false: '-translate-x-full pointer-events-none',
         },
      },
      defaultVariants: {
         isOpen: false,
      },
   }),
   nav_item: tv({
      slots: {
         wrapper:
            'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
         icon: 'size-4 shrink-0',
      },
      variants: {
         active: {
            true: {
               wrapper: 'bg-sidebar-accent text-sidebar-accent-foreground font-semibold',
               icon: 'text-sidebar-accent-foreground',
            },
            false: {
               wrapper: 'text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
               icon: 'text-muted-foreground',
            },
         },
      },
      defaultVariants: {
         active: false,
      },
   }),
   user_trigger: tv({
      base: 'flex items-center gap-2 rounded-full p-0.5 transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-ring',
      variants: {
         isOpen: {
            true: 'ring-2 ring-ring/40',
            false: 'hover:opacity-90',
         },
      },
      defaultVariants: {
         isOpen: false,
      },
   }),
   logout_button: tv({
      base: 'flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-destructive transition-colors cursor-pointer hover:bg-destructive-soft',
      variants: {
         loading: {
            true: 'opacity-50 pointer-events-none',
         },
      },
   }),
};

export const useStyle = {
   root: {
      wrapper: 'min-h-screen bg-background text-foreground',
      body_column: 'flex min-h-screen flex-col lg:pl-60',
   },
   sidebar: {
      desktop:
         'fixed inset-y-0 left-0 z-30 hidden w-60 flex-col justify-between border-r border-sidebar-border bg-sidebar px-3 py-4 lg:flex',
      mobile: themes.mobile_drawer,
      top: 'flex flex-col gap-6',
      brand_row: 'flex items-center justify-between px-2',
      brand_link: 'flex items-center gap-2.5',
      brand_mark:
         'flex size-8 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground shadow-2xs',
      brand_title: 'text-base font-semibold tracking-tight text-sidebar-foreground',
      nav: 'flex flex-col gap-1',
      nav_label: 'px-3 pb-1 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase',
      nav_item: themes.nav_item,
      footer: 'border-t border-sidebar-border pt-3 px-2',
   },
   header: {
      wrapper:
         'sticky top-0 z-20 flex h-14 items-center justify-between gap-2 border-b border-border bg-card/95 px-2.5 backdrop-blur-sm sm:px-4 lg:px-6',
      context_slot: 'flex min-w-0 flex-1 items-center',
      tools: 'flex shrink-0 items-center gap-1.5 sm:gap-2',
      user: {
         wrapper: 'relative',
         trigger: themes.user_trigger,
         initials:
            'flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-semibold text-accent-foreground border border-border',
         dropdown:
            'absolute right-0 top-full z-40 mt-2 w-64 overflow-hidden rounded-xl border border-border bg-popover shadow-lg',
         dropdown_header: 'flex flex-col gap-0.5 border-b border-border bg-muted/50 px-3.5 py-3',
         dropdown_name: 'truncate text-sm font-semibold text-foreground',
         dropdown_email: 'truncate text-xs text-muted-foreground',
         dropdown_role:
            'mt-1.5 inline-flex w-fit items-center rounded-full bg-accent px-2 py-0.5 text-[11px] font-medium text-accent-foreground',
         dropdown_body: 'p-1.5',
         logout_button: themes.logout_button,
         logout_icon: 'size-4 shrink-0',
      },
   },
   main: {
      wrapper: 'mx-auto w-full max-w-[1440px] flex-1 px-3 py-5 sm:px-4 lg:px-6 lg:py-6',
   },
   mobile: {
      overlay: 'fixed inset-0 z-30 bg-foreground/25 backdrop-blur-[1px] transition-opacity lg:hidden',
      open_btn:
         'inline-flex size-9 shrink-0 items-center justify-center rounded-md text-foreground transition-colors hover:bg-muted cursor-pointer lg:hidden',
      close_btn:
         'inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer lg:hidden',
   },
};
