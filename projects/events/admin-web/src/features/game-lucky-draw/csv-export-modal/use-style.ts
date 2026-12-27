import { tv } from 'tailwind-variants';

const themes = {
   column_card: tv({
      base: 'flex items-start gap-2.5 p-2.5 rounded-primary border text-left transition-colors cursor-pointer select-none',
      variants: {
         checked: {
            true: 'border-neutral-900 bg-neutral-100/90 text-neutral-950',
            false: 'border-utility-200 bg-neutral-50 text-neutral-700 hover:border-utility-300 hover:bg-neutral-100/50',
         },
         disabled: {
            true: 'opacity-50 pointer-events-none cursor-not-allowed',
            false: '',
         },
      },
      defaultVariants: {
         checked: false,
         disabled: false,
      },
   }),
   small_button: tv({
      base: 'inline-flex items-center gap-1 px-2.5 py-1 text-11 font-semibold rounded-primary border transition-colors cursor-pointer shrink-0',
      variants: {
         variant: {
            default: 'bg-neutral-50 text-neutral-700 border-utility-300 hover:bg-neutral-100 hover:text-neutral-950',
            accent: 'bg-primary-100/60 text-primary-800 border-primary-300 hover:bg-primary-100',
         },
         disabled: {
            true: 'opacity-50 pointer-events-none cursor-not-allowed',
            false: '',
         },
      },
      defaultVariants: {
         variant: 'default',
         disabled: false,
      },
   }),
   submit_button: tv({
      base: [
         'inline-flex items-center justify-center gap-[calc(var(--spacing-primary)*3/8)] px-primary py-[calc(var(--spacing-primary)/2)] text-13 font-semibold text-neutral-50',
         'bg-neutral-900 rounded-primary hover:bg-neutral-950 transition-colors cursor-pointer',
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
   refresh_icon: tv({
      base: 'size-3',
      variants: {
         loading: {
            true: 'animate-spin',
            false: '',
         },
      },
      defaultVariants: {
         loading: false,
      },
   }),
};

export const useStyle = {
   root: 'flex flex-col',
   content: 'flex flex-col gap-primary p-primary sm:p-secondary max-h-[70vh] overflow-y-auto',
   section: 'flex flex-col gap-2.5 p-3.5 bg-neutral-50 border border-utility-200 rounded-secondary',
   section_header: 'flex flex-wrap items-center justify-between gap-2',
   section_title_group: 'flex items-center gap-2 min-w-0',
   section_title: 'text-13 font-bold text-neutral-950',
   count_badge:
      'inline-flex items-center px-2 py-0.5 text-11 font-semibold text-neutral-700 bg-neutral-100 border border-utility-200 rounded-primary',
   actions_group: 'flex flex-wrap items-center gap-1.5',
   small_btn: themes.small_button,
   refresh_icon: themes.refresh_icon,
   hint: 'text-12 text-neutral-500 leading-relaxed',
   grid: 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2',
   column_card: themes.column_card,
   checkbox: 'mt-0.5 size-4 accent-neutral-900 rounded-primary cursor-pointer shrink-0',
   column_info: 'flex flex-col min-w-0 flex-1',
   column_label: 'text-12 font-semibold text-neutral-900 truncate',
   column_key: 'font-mono text-10 text-neutral-500 truncate',
   empty_box:
      'flex items-center justify-center p-4 text-center text-12 text-neutral-500 bg-neutral-100/70 border border-dashed border-utility-300 rounded-primary',
   custom_add_row: 'flex items-center gap-2 pt-1',
   custom_input:
      'flex-1 h-8 px-2.5 text-12 text-neutral-900 bg-neutral-50 border border-utility-300 rounded-primary focus:outline-none focus:border-neutral-900',
   footer: {
      wrapper:
         'flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2 px-primary sm:px-secondary py-primary bg-neutral-100/60 border-t border-utility-200',
      summary_text: 'text-12 font-medium text-neutral-600',
      buttons: 'flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-2',
      cancel_button:
         'px-primary py-[calc(var(--spacing-primary)/2)] text-center text-neutral-700 text-13 font-medium bg-neutral-50 border border-utility-300 rounded-primary transition-colors cursor-pointer hover:bg-neutral-100',
      submit_button: themes.submit_button,
   },
};
