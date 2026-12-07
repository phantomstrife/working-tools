import { tv } from 'tailwind-variants';

const themes = {
   category_tab: tv({
      base: 'inline-flex items-center gap-2 px-3.5 py-2 text-13 font-semibold rounded-primary border transition-colors cursor-pointer whitespace-nowrap',
      variants: {
         active: {
            true: 'bg-neutral-900 text-neutral-50 border-neutral-900',
            false: 'bg-neutral-50 text-neutral-600 border-utility-300 hover:bg-neutral-100 hover:text-neutral-950',
         },
      },
      defaultVariants: {
         active: false,
      },
   }),
   category_count: tv({
      base: 'px-1.5 py-0.5 text-11 font-bold rounded-full',
      variants: {
         active: {
            true: 'bg-neutral-700 text-neutral-50',
            false: 'bg-neutral-200 text-neutral-700',
         },
      },
   }),
   reorder_btn: tv({
      base: 'inline-flex items-center justify-center size-7 rounded-primary border border-utility-300 bg-neutral-50 transition-colors',
      variants: {
         disabled: {
            true: 'opacity-40 pointer-events-none cursor-not-allowed',
            false: 'text-neutral-700 hover:bg-neutral-100 cursor-pointer',
         },
      },
   }),
   swatch_btn: tv({
      base: 'size-6 rounded-full border-2 transition-transform cursor-pointer',
      variants: {
         selected: {
            true: 'scale-110 border-neutral-950 ring-2 ring-primary-500/30',
            false: 'border-transparent hover:scale-105',
         },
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
   tabs: {
      wrapper: 'flex flex-wrap items-center gap-2',
      tab: themes.category_tab,
      count: themes.category_count,
   },
   info_banner: {
      box: 'flex items-start gap-2.5 px-primary py-3 text-13 text-info-800 bg-info-50 border border-info-200 rounded-primary',
      icon: 'shrink-0 mt-0.5 text-info-600',
   },
   table: {
      card: 'bg-neutral-50 border border-utility-300 rounded-secondary shadow-xs overflow-hidden',
      scroll: 'overflow-x-auto',
      el: 'w-full text-left border-collapse whitespace-nowrap',
      thead: 'bg-neutral-100 border-b border-utility-300',
      th: 'px-primary py-3 text-11 font-bold uppercase text-neutral-600',
      th_right: 'px-primary py-3 text-11 font-bold uppercase text-neutral-600 text-right',
      tbody: 'divide-y divide-neutral-200',
      tr: 'hover:bg-neutral-100/60 transition-colors',
      td: 'px-primary py-3 align-middle text-13 text-neutral-700',
      td_right: 'px-primary py-3 align-middle text-right',
      empty: 'py-14 text-center text-14 text-neutral-500 font-medium',
      order_group: 'inline-flex items-center gap-1',
      order_num: 'w-6 text-center text-12 font-semibold text-neutral-500',
      reorder_btn: themes.reorder_btn,
      code: 'px-2 py-0.5 text-12 font-mono text-neutral-800 bg-neutral-100 border border-utility-300 rounded-primary',
      labels_stack: 'flex flex-col gap-0.5',
      label_primary: 'text-13 font-semibold text-neutral-950',
      label_secondary: 'text-12 text-neutral-500',
      pill: 'inline-flex items-center gap-1.5 px-2.5 py-1 text-12 font-semibold text-neutral-50 rounded-full shadow-2xs',
      pill_dot: 'size-2 rounded-full bg-neutral-50/80',
      status_btn: 'cursor-pointer',
   },
   modal: {
      color_section: 'flex flex-col gap-2 sm:col-span-2',
      color_label: 'text-13 font-medium text-neutral-800',
      color_row: 'flex flex-wrap items-center gap-2',
      swatch_btn: themes.swatch_btn,
      color_picker: 'size-8 border border-utility-300 rounded-primary cursor-pointer bg-transparent',
      preview_box:
         'flex flex-wrap items-center justify-between gap-2 p-3 bg-neutral-100/70 border border-utility-300 rounded-primary sm:col-span-2',
      preview_label: 'text-12 font-semibold text-neutral-600',
      preview_pills: 'flex flex-wrap items-center gap-2',
      toggle_box:
         'flex items-center gap-2.5 p-3 bg-neutral-100/70 border border-utility-300 rounded-primary sm:col-span-2 cursor-pointer',
      checkbox: 'size-4 accent-neutral-900 cursor-pointer shrink-0',
      toggle_label: 'text-13 font-semibold text-neutral-900',
   },
};
