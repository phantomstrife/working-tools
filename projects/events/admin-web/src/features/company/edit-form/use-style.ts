import { tv } from 'tailwind-variants';

const themes = {
   trigger: tv({
      base: 'inline-flex h-8.5 shrink-0 items-center justify-center gap-1.5 rounded-md px-3 text-xs sm:text-13 font-medium transition-colors cursor-pointer whitespace-nowrap',
      variants: {
         variant: {
            outline: 'border border-border bg-card text-foreground hover:bg-muted',
            primary: 'bg-primary text-primary-foreground shadow-2xs hover:bg-primary-700',
         },
      },
      defaultVariants: {
         variant: 'outline',
      },
   }),
   modal: tv({
      base: 'fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-primary bg-foreground/45 backdrop-blur-[2px]',
      variants: {
         isOpen: {
            true: '',
            false: 'hidden',
         },
      },
   }),
   button: tv({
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

export const useStyle = {
   root: {
      wrapper: themes.trigger,
   },
   modal: {
      wrapper: themes.modal,
      form: 'flex flex-col w-full max-w-2xl max-h-[92dvh] bg-card border border-border rounded-xl shadow-xl overflow-y-auto',
      header: {
         wrapper:
            'sticky top-0 z-10 flex items-center justify-between gap-2 px-5 py-4 bg-card border-b border-border',
         title: 'flex flex-wrap items-center gap-2 text-foreground text-base sm:text-lg font-semibold',
         close_button:
            'shrink-0 inline-flex size-8 items-center justify-center text-muted-foreground rounded-md transition-colors cursor-pointer hover:text-foreground hover:bg-muted',
         close_icon: 'size-4',
      },
      body: {
         wrapper: 'grid grid-cols-1 sm:grid-cols-2 gap-4 p-5',
      },
      footer: {
         wrapper:
            'flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2 px-5 py-3.5 bg-muted/40 border-t border-border',
         cancel_button:
            'inline-flex h-9 items-center justify-center rounded-md border border-border bg-card px-4 text-sm font-medium text-foreground transition-colors cursor-pointer hover:bg-muted',
         save_button: themes.button,
      },
   },
};
