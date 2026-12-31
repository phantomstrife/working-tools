import { tv } from 'tailwind-variants';

export const useStyle = {
   root: {
      wrapper: tv({
         base: 'relative flex items-center justify-center min-h-screen px-4 py-8 bg-background',
      }),
   },
   content: {
      wrapper: tv({
         base: [
            'relative z-10 w-full max-w-md p-6 sm:p-8 shadow-xl',
            'bg-card/95 backdrop-blur-md',
            'border border-border rounded-2xl',
         ],
      }),
   },
};
