import { tv } from 'tailwind-variants';

const themes = {
   tab: tv({
      slots: {
         wrapper:
            'inline-flex items-center gap-2 px-3.5 py-2 text-13 font-semibold rounded-primary whitespace-nowrap transition-colors',
         icon: 'size-4 shrink-0',
      },
      variants: {
         active: {
            true: {
               wrapper: 'bg-neutral-900 text-neutral-50 shadow-xs',
               icon: 'text-neutral-50',
            },
            false: {
               wrapper: 'text-neutral-600 hover:text-neutral-950 hover:bg-neutral-100',
               icon: 'text-neutral-400',
            },
         },
      },
      defaultVariants: {
         active: false,
      },
   }),
};

export const useStyle = {
   root: {
      wrapper:
         'flex items-center gap-1.5 p-1.5 bg-neutral-50 border border-utility-300 rounded-secondary overflow-x-auto',
   },
   tab: themes.tab,
};
