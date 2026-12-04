import { tv } from 'tailwind-variants';

const themes = {
   button: tv({
      base: 'w-full h-10 px-primary text-14 font-semibold text-neutral-50 bg-neutral-900 rounded-primary transition-colors cursor-pointer hover:bg-neutral-950',
      variants: {
         loading: {
            true: 'opacity-50 pointer-events-none cursor-not-allowed',
            false: '',
         },
      },
      defaultVariants: {
         loading: false,
      },
   }),
};

export const useStyle = {
   root: {
      wrapper: 'flex flex-col gap-secondary',
   },
   top: {
      wrapper: 'flex flex-col items-center text-center gap-2',
      icon: 'flex size-12 items-center justify-center text-neutral-50 bg-neutral-950 rounded-secondary',
      header: 'text-20 font-bold text-neutral-950',
      description: 'text-13 text-neutral-500 leading-relaxed',
   },
   form: {
      wrapper: 'flex flex-col gap-3',
      input: {
         wrapper:
            'flex items-center gap-2.5 px-primary h-10 bg-neutral-100 border border-utility-300 rounded-primary text-neutral-500 focus-within:bg-neutral-50 focus-within:border-primary-500 transition-colors',
         field: 'w-full min-w-0 bg-transparent text-14 text-neutral-950 placeholder:text-neutral-400',
      },
   },
   error: {
      wrapper: 'px-primary py-2.5 text-13 font-medium text-error-700 bg-error-50 border border-error-200 rounded-primary',
   },
   tool: {
      wrapper: 'flex flex-col',
      button: themes.button,
   },
};
