import { tv } from 'tailwind-variants';

const themes = {
   game_status_badge: tv({
      base: 'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap shrink-0',
      variants: {
         status: {
            PENDING: 'bg-warning-soft text-warning',
            READY: 'bg-info-soft text-info',
            LIVE: 'bg-success-soft text-success',
            FINISHED: 'bg-muted text-muted-foreground',
         },
      },
      defaultVariants: {
         status: 'READY',
      },
   }),
   refresh_icon: tv({
      base: 'size-4 text-muted-foreground shrink-0',
      variants: {
         loading: {
            true: 'animate-spin',
         },
      },
      defaultVariants: {
         loading: false,
      },
   }),
};

export const useStyle = {
   root: {
      wrapper: 'flex flex-col gap-5',
   },
   selector: {
      wrapper:
         'flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-between gap-3 p-3.5 sm:p-4 bg-card border border-border rounded-xl shadow-card',
      fields: 'grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 flex-1 min-w-0',
      field: 'flex items-center gap-2.5 h-9 px-3 bg-background border border-input rounded-md min-w-0 focus-within:border-primary focus-within:bg-card focus-within:ring-2 focus-within:ring-ring/20 transition-colors',
      icon: 'size-4 text-muted-foreground shrink-0',
      label: 'text-xs font-medium text-muted-foreground shrink-0',
      select: 'flex-1 text-base sm:text-sm font-medium text-foreground bg-transparent cursor-pointer min-w-0 truncate',
      actions: 'flex items-center justify-between sm:justify-end gap-2 shrink-0',
      status: themes.game_status_badge,
      refresh_button:
         'inline-flex h-9 items-center justify-center gap-1.5 px-3 text-xs sm:text-13 font-medium text-foreground bg-card hover:bg-muted border border-border rounded-md transition-colors cursor-pointer shrink-0',
      refresh_icon: themes.refresh_icon,
   },
   empty: {
      wrapper:
         'flex flex-col items-center justify-center gap-3 py-16 px-6 text-center bg-card border border-border rounded-xl shadow-card',
      icon: 'flex items-center justify-center size-11 bg-accent text-accent-foreground rounded-full',
      loading_icon: 'animate-spin',
      title: 'text-base font-semibold text-foreground',
      description: 'max-w-md text-sm text-muted-foreground',
   },
};
