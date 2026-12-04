import { tv } from 'tailwind-variants';

export const useStyle = {
   root: {
      wrapper: tv({
         base: 'flex items-center justify-center min-h-screen px-primary py-secondary bg-neutral-100',
      }),
   },
   content: {
      wrapper: tv({
         base: [
            'w-full max-w-115 p-primary sm:p-[calc(var(--spacing-primary)*2)] shadow-xl',
            'bg-neutral-50 border border-utility-300 rounded-secondary',
         ],
      }),
   },
};
