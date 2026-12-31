import { tv } from 'tailwind-variants';

const themes = {
   prize_image: tv({
      base: 'size-full object-cover',
      variants: {
         depleted: {
            true: 'opacity-60 grayscale',
         },
      },
      defaultVariants: {
         depleted: false,
      },
   }),
   stock_bar_fill: tv({
      base: 'h-full rounded-full transition-all',
      variants: {
         status: {
            IN_STOCK: 'bg-primary',
            LOW_STOCK: 'bg-warning-500',
            DEPLETED: 'bg-destructive',
         },
      },
      defaultVariants: {
         status: 'IN_STOCK',
      },
   }),
   status_badge: tv({
      base: 'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
      variants: {
         status: {
            IN_STOCK: 'bg-success-soft text-success',
            LOW_STOCK: 'bg-warning-soft text-warning',
            DEPLETED: 'bg-destructive-soft text-destructive',
         },
      },
      defaultVariants: {
         status: 'IN_STOCK',
      },
   }),
};

export const useStyle = {
   tier_badge:
      'num inline-flex items-center rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-accent-foreground',
   prize: {
      wrapper: 'flex items-center gap-3',
      thumb: 'relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-muted text-muted-foreground',
      image: themes.prize_image,
      icon: 'size-4.5',
      info: 'min-w-0',
      name: 'text-sm font-medium text-foreground truncate max-w-64 sm:max-w-md',
      description: 'text-xs text-muted-foreground truncate max-w-64 sm:max-w-md',
      designated_badge:
         'mt-1 inline-flex items-center gap-1 rounded-full bg-info-soft px-2 py-0.5 text-[11px] font-medium text-info',
   },
   stock: {
      wrapper: 'flex flex-col gap-1',
      text: 'num text-13 font-semibold text-foreground',
      total: 'text-muted-foreground font-normal',
      track: 'w-20 h-1.5 bg-muted rounded-full overflow-hidden',
      fill: themes.stock_bar_fill,
   },
   status_badge: themes.status_badge,
};
