import { tv } from 'tailwind-variants';

const themes = {
   button: tv({
      base: 'inline-flex items-center justify-center size-8 rounded-primary border border-transparent transition-colors cursor-pointer',
      variants: {
         danger: {
            true: 'text-neutral-500 hover:text-error-600 hover:bg-error-50 hover:border-error-200',
            false: 'text-neutral-500 hover:text-neutral-950 hover:bg-neutral-100 hover:border-utility-300',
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
