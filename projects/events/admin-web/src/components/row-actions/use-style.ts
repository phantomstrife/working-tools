import { tv } from 'tailwind-variants';

const themes = {
   button: tv({
      base: 'inline-flex size-8 items-center justify-center rounded-md transition-colors cursor-pointer',
      variants: {
         danger: {
            true: 'text-destructive hover:bg-destructive-soft',
            false: 'text-muted-foreground hover:text-foreground hover:bg-muted',
         },
      },
      defaultVariants: {
         danger: false,
      },
   }),
};

export const useStyle = {
   wrapper: 'inline-flex items-center justify-end gap-1',
   button: themes.button,
   icon: 'size-4',
};
