import { tv } from 'tailwind-variants';

const themes = {
   badge: tv({
      slots: {
         wrapper: 'inline-flex items-center gap-1.5 px-2.5 py-1 text-11 font-semibold rounded-full border shrink-0',
         dot: 'size-2 rounded-full',
      },
      variants: {
         status: {
            live: {
               wrapper: 'bg-success-50 border-success-300 text-success-800',
               dot: 'bg-success-500 animate-pulse',
            },
            connecting: {
               wrapper: 'bg-warning-50 border-warning-300 text-warning-800',
               dot: 'bg-warning-500 animate-pulse',
            },
            reconnecting: {
               wrapper: 'bg-warning-50 border-warning-300 text-warning-800',
               dot: 'bg-warning-500',
            },
            paused: {
               wrapper: 'bg-neutral-100 border-utility-300 text-neutral-600',
               dot: 'bg-neutral-400',
            },
         },
      },
      defaultVariants: {
         status: 'connecting',
      },
   }),
};

export const useStyle = {
   root: themes.badge,
};
