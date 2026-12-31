import { tv } from 'tailwind-variants';

const themes = {
   confirm_button: tv({
      base: 'inline-flex h-9 items-center justify-center rounded-md px-4 text-sm font-medium text-destructive-foreground bg-destructive hover:opacity-90 transition-opacity cursor-pointer shadow-2xs',
      variants: {
         disabled: {
            true: 'opacity-50 pointer-events-none cursor-not-allowed',
            false: '',
         },
      },
      defaultVariants: {
         disabled: false,
      },
   }),
};

export const useStyle = {
   message: 'text-foreground/85 text-sm leading-relaxed',
   cancel_button:
      'inline-flex h-9 items-center justify-center rounded-md border border-border bg-card px-4 text-sm font-medium text-foreground transition-colors cursor-pointer hover:bg-muted',
   confirm_button: themes.confirm_button,
};
