import { tv } from 'tailwind-variants';

const themes = {
   sub_tab: tv({
      base: 'inline-flex items-center gap-2 px-4 py-2.5 text-13 font-semibold rounded-primary border transition-colors cursor-pointer whitespace-nowrap',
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
   tab_count: tv({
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
   check_chip: tv({
      base: 'inline-flex items-center gap-2 px-3 py-2 text-13 font-medium rounded-primary border transition-colors cursor-pointer select-none',
      variants: {
         checked: {
            true: 'bg-primary-100/70 text-primary-900 border-primary-300',
            false: 'bg-neutral-50 text-neutral-700 border-utility-300 hover:bg-neutral-100',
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
      tab: themes.sub_tab,
      count: themes.tab_count,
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
      empty: 'py-12 text-center text-14 text-neutral-500 font-medium',
      order_group: 'inline-flex items-center gap-1',
      order_num: 'w-6 text-center text-12 font-semibold text-neutral-500',
      reorder_btn: themes.reorder_btn,
      slug: 'px-2 py-0.5 text-12 font-mono text-neutral-800 bg-neutral-100 border border-utility-300 rounded-primary',
      labels_stack: 'flex flex-col gap-1',
      label_row: 'flex items-center gap-2',
      label_secondary: 'text-12 text-neutral-500',
      pill: 'inline-flex items-center gap-1.5 px-2.5 py-1 text-12 font-semibold text-neutral-50 rounded-full shadow-2xs',
      pill_dot: 'size-2 rounded-full bg-neutral-50/85 shrink-0',
      flags_stack: 'flex flex-wrap items-center gap-1.5',
      flag_submit:
         'inline-flex items-center gap-1 px-2 py-0.5 text-11 font-semibold text-info-800 bg-info-100 border border-info-200 rounded-full',
      flag_terminal:
         'inline-flex items-center gap-1 px-2 py-0.5 text-11 font-semibold text-success-800 bg-success-100 border border-success-200 rounded-full',
      flag_none: 'text-12 text-neutral-400',
      status_btn: 'cursor-pointer',
      direction_row: 'inline-flex items-center gap-2',
      direction_arrow: 'text-neutral-400 shrink-0',
      chip_group: 'flex flex-wrap items-center gap-1.5',
      role_chip:
         'inline-flex items-center gap-1.5 px-2 py-0.5 text-11 font-semibold text-neutral-700 bg-neutral-100 border border-utility-300 rounded-full',
      role_dot: 'size-2 rounded-full shrink-0',
      field_chip:
         'inline-flex items-center gap-1 px-2 py-0.5 text-11 font-semibold text-warning-800 bg-warning-100 border border-warning-200 rounded-full',
      direct_chip:
         'inline-flex items-center gap-1 px-2 py-0.5 text-11 font-semibold text-success-800 bg-success-50 border border-success-200 rounded-full',
      prompt_text: 'max-w-[16rem] truncate text-12 text-neutral-600 block',
   },
   visual: {
      section: 'flex flex-col gap-primary p-primary sm:p-secondary bg-neutral-50 border border-utility-300 rounded-secondary shadow-xs',
      header: 'flex flex-col gap-1',
      title_row: 'flex items-center gap-2 text-16 font-bold text-neutral-950',
      desc: 'text-13 text-neutral-600',
      grid: 'grid grid-cols-1 lg:grid-cols-2 gap-primary',
      card: 'flex flex-col gap-3 p-primary bg-neutral-100/50 border border-utility-200 rounded-primary',
      card_top: 'flex items-center justify-between gap-2 pb-2 border-b border-utility-200',
      card_slug: 'text-11 font-mono text-neutral-500',
      group: 'flex flex-col gap-1.5',
      group_label: 'text-11 font-bold uppercase text-neutral-500',
      allowed_list: 'flex flex-col gap-1.5',
      allowed_item:
         'flex flex-wrap items-center justify-between gap-2 px-2.5 py-2 bg-success-50/70 border border-success-200 rounded-primary',
      allowed_left: 'inline-flex items-center gap-2 text-12 font-semibold text-success-900',
      allowed_arrow: 'text-success-700 shrink-0',
      allowed_meta: 'flex flex-wrap items-center gap-1',
      no_outgoing: 'text-12 text-neutral-500 italic py-1',
      blocked_list: 'flex flex-wrap items-center gap-1.5',
      blocked_chip:
         'inline-flex items-center gap-1 px-2 py-0.5 text-11 font-medium text-error-700 bg-error-50 border border-error-200 rounded-full',
   },
   transitions: {
      wrapper: 'flex flex-col gap-secondary',
   },
   modal: {
      color_section: 'flex flex-col gap-2 sm:col-span-2',
      color_label: 'text-13 font-medium text-neutral-800',
      color_row: 'flex flex-wrap items-center gap-2',
      swatch_btn: themes.swatch_btn,
      color_picker: 'size-8 border border-utility-300 rounded-primary cursor-pointer bg-transparent',
      toggle_stack: 'flex flex-col gap-2 sm:col-span-2',
      toggle_box:
         'flex items-center gap-2.5 p-3 bg-neutral-100/70 border border-utility-300 rounded-primary cursor-pointer',
      checkbox: 'size-4 accent-neutral-900 cursor-pointer shrink-0',
      toggle_label: 'text-13 font-semibold text-neutral-900',
      choice_section: 'flex flex-col gap-2 sm:col-span-2',
      choice_header: 'flex items-center justify-between gap-2',
      choice_label: 'text-13 font-medium text-neutral-800',
      choice_hint: 'text-12 text-neutral-500 leading-relaxed',
      choice_error: 'text-12 font-medium text-error-600',
      choice_row: 'flex flex-wrap items-center gap-2',
      check_chip: themes.check_chip,
      prompt_section: 'grid grid-cols-1 sm:grid-cols-2 gap-primary sm:col-span-2 pt-2 border-t border-utility-200',
   },
};
