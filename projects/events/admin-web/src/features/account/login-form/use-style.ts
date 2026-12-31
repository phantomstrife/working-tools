import { tv } from 'tailwind-variants';

const themes = {
   button: tv({
      base: 'inline-flex h-10 w-full items-center justify-center rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-2xs transition-colors hover:bg-primary-700 cursor-pointer',
      variants: {
         loading: {
            true: 'opacity-60 pointer-events-none cursor-not-allowed',
         },
      },
      defaultVariants: {
         loading: false,
      },
   }),
};

export const useStyle = {
   root: {
      wrapper: 'flex flex-col gap-6',
   },
   top: {
      wrapper: 'flex flex-col items-center gap-2 text-center',
      brand_badge:
         'mb-1 flex size-11 items-center justify-center rounded-xl bg-primary text-lg font-bold text-primary-foreground shadow-sm',
      header: 'text-xl sm:text-2xl font-semibold tracking-tight text-foreground',
      description: 'text-sm text-muted-foreground leading-relaxed',
   },
   form: {
      wrapper: 'flex flex-col gap-3.5 w-full',
      field: 'flex flex-col gap-1.5',
      label: 'text-xs font-medium text-foreground',
      input: {
         wrapper:
            'flex h-10 items-center gap-2.5 w-full px-3 bg-background border border-input rounded-md transition-colors focus-within:border-primary focus-within:bg-card focus-within:ring-2 focus-within:ring-ring/20',
         icon: 'size-4 text-muted-foreground shrink-0',
         field: 'w-full text-base sm:text-sm text-foreground bg-transparent placeholder:text-muted-foreground focus:outline-none',
      },
   },
   error: {
      wrapper: 'rounded-lg bg-destructive-soft px-3.5 py-2.5 text-sm font-medium text-destructive text-center',
   },
   tool: {
      wrapper: 'flex items-center justify-between w-full pt-1',
      button: themes.button,
   },
};
