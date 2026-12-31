import { tv } from 'tailwind-variants';

const themes = {
   submit_btn: tv({
      base: 'w-full inline-flex h-10 items-center justify-center gap-2 rounded-md px-4 text-sm font-medium transition-colors cursor-pointer shadow-2xs',
      variants: {
         disabled: {
            true: 'bg-muted text-muted-foreground cursor-not-allowed pointer-events-none',
            false: 'bg-primary text-primary-foreground hover:bg-primary-700',
         },
      },
      defaultVariants: {
         disabled: false,
      },
   }),
};

export const useStyle = {
   root: {
      wrapper: 'flex items-center justify-center min-h-[calc(100dvh-10rem)] py-6',
      card: 'w-full max-w-md flex flex-col gap-5 p-6 bg-card border border-border rounded-xl shadow-card',
      header: 'flex flex-col gap-1',
      title: 'text-xl font-semibold tracking-tight text-foreground',
      description: 'text-sm text-muted-foreground',
      form: 'flex flex-col gap-4',
      field: 'flex flex-col gap-1.5',
      label: 'flex items-center gap-1.5 text-xs font-medium text-foreground',
      select:
         'w-full h-10 px-3 text-sm text-foreground bg-card border border-input rounded-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-ring/20 transition-colors cursor-pointer',
      submit: themes.submit_btn,
      empty: 'flex flex-col items-center justify-center gap-3 py-8 text-center',
      empty_icon: 'flex items-center justify-center size-11 bg-accent text-accent-foreground rounded-full',
      loading_icon: 'animate-spin',
      empty_title: 'text-base font-semibold text-foreground',
      empty_description: 'text-sm text-muted-foreground',
   },
};
