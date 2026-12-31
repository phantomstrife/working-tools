import { tv } from 'tailwind-variants';

const themes = {
   submit_button: tv({
      base: [
         'inline-flex h-9 items-center justify-center rounded-md px-4 text-sm font-medium text-primary-foreground',
         'bg-primary hover:bg-primary-700 transition-colors cursor-pointer shadow-2xs',
      ],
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

export const modalFormStyle = {
   form: 'flex flex-col',
   grid: 'grid grid-cols-1 sm:grid-cols-2 gap-4 p-5',
   full_span: 'sm:col-span-2',
   footer: {
      wrapper:
         'flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2 px-5 py-3.5 bg-muted/40 border-t border-border',
      cancel_button:
         'inline-flex h-9 items-center justify-center rounded-md border border-border bg-card px-4 text-sm font-medium text-foreground transition-colors cursor-pointer hover:bg-muted',
      submit_button: themes.submit_button,
   },
};
