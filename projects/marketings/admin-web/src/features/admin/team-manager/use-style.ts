import { tv } from 'tailwind-variants';

const themes = {
   action_btn: tv({
      base: 'inline-flex items-center gap-1.5 px-3 py-1.5 text-12 font-semibold rounded-primary border transition-colors cursor-pointer',
      variants: {
         variant: {
            primary: 'bg-neutral-900 text-neutral-50 border-neutral-900 hover:bg-neutral-950',
            secondary: 'bg-neutral-50 text-neutral-800 border-utility-300 hover:bg-neutral-100',
            accent: 'bg-primary-100 text-primary-700 border-primary-200 hover:bg-primary-200/70',
         },
         disabled: {
            true: 'opacity-50 pointer-events-none cursor-not-allowed',
            false: '',
         },
      },
      defaultVariants: {
         variant: 'secondary',
         disabled: false,
      },
   }),
};

export const useStyle = {
   root: {
      wrapper: 'flex flex-col gap-secondary',
   },
   header: {
      row: 'flex flex-col sm:flex-row sm:items-center justify-between gap-primary',
      text: 'flex flex-col gap-1',
      title: 'text-22 font-bold text-neutral-950',
      subtitle: 'text-14 text-neutral-600',
      create_btn:
         'inline-flex items-center justify-center gap-2 px-primary py-2.5 text-13 font-semibold text-neutral-50 bg-neutral-900 rounded-primary hover:bg-neutral-950 transition-colors cursor-pointer shrink-0',
   },
   toolbar: {
      wrapper: 'relative flex items-center max-w-md',
      icon: 'absolute left-3.5 size-4 text-neutral-400 pointer-events-none',
      input: 'pl-10 pr-primary w-full h-10 text-13 text-neutral-950 bg-neutral-50 border border-utility-300 rounded-primary focus:border-primary-500',
   },
   list: {
      wrapper: 'flex flex-col gap-primary',
      empty:
         'p-secondary py-14 text-center text-14 font-medium text-neutral-500 bg-neutral-50 border border-utility-300 rounded-secondary',
   },
   card: {
      wrapper: 'flex flex-col bg-neutral-50 border border-utility-300 rounded-secondary shadow-xs overflow-hidden',
      main: 'flex flex-col lg:flex-row lg:items-center justify-between gap-primary p-primary sm:p-secondary',
      info: 'flex flex-col gap-1.5 min-w-0',
      title_row: 'flex flex-wrap items-center gap-2',
      name: 'text-16 font-bold text-neutral-950',
      slug: 'px-2 py-0.5 text-11 font-mono text-neutral-600 bg-neutral-100 border border-utility-300 rounded-primary',
      workflow_pill: tv({
         base: 'inline-flex items-center gap-1 px-2 py-0.5 text-11 font-semibold rounded-primary border',
         variants: {
            configured: {
               true: 'bg-info-50 text-info-700 border-info-200',
               false: 'bg-warning-50 text-warning-700 border-warning-200',
            },
         },
      }),
      description: 'text-13 text-neutral-600 leading-relaxed',
      actions: 'flex flex-wrap items-center gap-2 shrink-0',
      action_btn: themes.action_btn,
   },
   roster: {
      panel: 'grid grid-cols-1 md:grid-cols-2 gap-primary p-primary sm:p-secondary bg-neutral-100/60 border-t border-utility-200',
      column: 'flex flex-col gap-2 p-primary bg-neutral-50 border border-utility-200 rounded-primary',
      heading: 'text-12 font-bold uppercase tracking-wide text-neutral-600',
      items: 'flex flex-col gap-1.5',
      member_row: 'flex items-center justify-between gap-2 px-2.5 py-1.5 bg-neutral-100/70 rounded-primary',
      member_info: 'flex flex-col min-w-0',
      member_name: 'text-13 font-semibold text-neutral-900 truncate',
      member_email: 'text-11 text-neutral-500 truncate',
      remove_btn:
         'p-1 text-neutral-400 hover:text-error-600 rounded-primary transition-colors cursor-pointer shrink-0',
      empty: 'text-12 text-neutral-400 italic py-2',
   },
   modal: {
      toggle_box:
         'flex items-center gap-2.5 p-3 bg-neutral-100/70 border border-utility-300 rounded-primary sm:col-span-2 cursor-pointer',
      checkbox: 'size-4 accent-neutral-900 cursor-pointer shrink-0',
      toggle_label: 'text-13 font-semibold text-neutral-900',
      roster_body: 'flex flex-col gap-primary p-primary sm:p-secondary',
      roster_search:
         'px-primary h-9.5 w-full text-13 text-neutral-950 bg-neutral-100 border border-utility-300 rounded-primary focus:bg-neutral-50 focus:border-primary-500',
      roster_group: 'flex flex-col gap-1.5',
      roster_group_title: 'text-12 font-bold uppercase tracking-wide text-neutral-500',
      roster_grid:
         'grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto p-2 bg-neutral-100/60 border border-utility-200 rounded-primary',
      roster_item:
         'flex items-center gap-2.5 px-2.5 py-2 bg-neutral-50 border border-utility-200 rounded-primary cursor-pointer hover:border-utility-400',
      roster_item_text: 'flex flex-col min-w-0',
   },
};
