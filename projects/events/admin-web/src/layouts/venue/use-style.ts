import { tv } from 'tailwind-variants';

const themes = {
   mode_button: tv({
      base: 'inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-xs sm:text-13 font-medium transition-colors cursor-pointer whitespace-nowrap',
      variants: {
         active: {
            true: 'bg-primary text-primary-foreground shadow-2xs',
            false: 'text-muted-foreground hover:text-foreground hover:bg-muted',
         },
      },
      defaultVariants: {
         active: false,
      },
   }),
   role_badge: tv({
      base: 'mt-1.5 inline-flex w-fit items-center rounded-full px-2 py-0.5 text-[11px] font-medium',
      variants: {
         role: {
            SUPER_ADMIN: 'bg-accent text-accent-foreground',
            ADMIN: 'bg-info-soft text-info',
            FIELD_STAFF: 'bg-info-soft text-info',
            GUARD: 'bg-success-soft text-success',
            NOT_ASSIGNED: 'bg-muted text-muted-foreground',
         },
      },
      defaultVariants: {
         role: 'GUARD',
      },
   }),
   user_trigger: tv({
      base: 'flex items-center justify-center rounded-full p-0.5 transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-ring',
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
};

export const useStyle = {
   root: {
      wrapper: 'flex flex-col min-h-screen bg-background text-foreground',
      main: 'flex-1 w-full max-w-[1440px] mx-auto px-3 py-5 sm:px-4 lg:px-6 lg:py-6',
   },
   header: {
      wrapper:
         'sticky top-0 z-30 flex items-center justify-between gap-2 px-3 sm:px-4 lg:px-6 h-14 bg-card/90 backdrop-blur-sm border-b border-border',
      brand: {
         wrapper: 'flex items-center gap-2.5 min-w-0',
         logo: 'flex items-center justify-center size-8 bg-primary text-primary-foreground rounded-lg shadow-2xs shrink-0',
         title_group: 'flex flex-col min-w-0',
         title: 'text-sm sm:text-base font-semibold tracking-tight text-foreground leading-tight truncate',
         subtitle: 'text-[11px] text-muted-foreground truncate',
      },
      right: 'flex items-center gap-2 sm:gap-3 shrink-0',
      modes: {
         wrapper: 'hidden md:flex items-center gap-1 p-1 bg-muted border border-border rounded-lg',
         button: themes.mode_button,
      },
      user: {
         wrapper: 'relative',
         trigger: themes.user_trigger,
         initials:
            'flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-semibold text-accent-foreground border border-border',
         dropdown:
            'absolute right-0 top-full mt-2 w-64 bg-popover border border-border rounded-xl shadow-lg overflow-hidden z-40',
         dropdown_header: 'flex flex-col gap-0.5 px-3.5 py-3 bg-muted/50 border-b border-border',
         dropdown_name: 'text-sm font-semibold text-foreground truncate',
         dropdown_email: 'text-xs text-muted-foreground truncate',
         dropdown_role: themes.role_badge,
         dropdown_modes: 'flex md:hidden flex-col gap-0.5 p-1.5 border-b border-border',
         dropdown_mode_btn: tv({
            base: 'flex w-full items-center gap-2 px-3 py-2 text-sm font-medium rounded-md transition-colors cursor-pointer',
            variants: {
               active: {
                  true: 'bg-accent text-accent-foreground font-semibold',
                  false: 'text-foreground hover:bg-muted',
               },
            },
            defaultVariants: {
               active: false,
            },
         }),
         dropdown_body: 'p-1.5',
         logout_button:
            'flex w-full items-center gap-2 px-3 py-2 text-sm font-medium text-destructive rounded-md transition-colors cursor-pointer hover:bg-destructive-soft',
         logout_icon: 'size-4 shrink-0',
      },
   },
};
