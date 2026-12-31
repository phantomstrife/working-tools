import { tv } from 'tailwind-variants';

const themes = {
   status: tv({
      slots: {
         wrapper: 'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 whitespace-nowrap',
         dot: 'size-1.5 rounded-full shrink-0',
      },
      variants: {
         status: {
            ACTIVE: {
               wrapper: 'bg-success-soft text-success',
               dot: 'bg-live',
            },
            INACTIVE: {
               wrapper: 'bg-destructive-soft text-destructive',
               dot: 'bg-destructive',
            },
            SUSPENDED: {
               wrapper: 'bg-muted text-muted-foreground',
               dot: 'bg-muted-foreground',
            },
         },
      },
      defaultVariants: {
         status: 'SUSPENDED',
      },
   }),
};

export const useStyle = {
   root: themes.status,
   info: {
      text: 'text-xs font-medium capitalize',
   },
};
