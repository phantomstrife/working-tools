import { tv } from 'tailwind-variants';

const themes = {
   reorder_btn: tv({
      base: 'inline-flex items-center justify-center size-7 rounded-primary border border-utility-300 bg-neutral-50 transition-colors',
      variants: {
         disabled: {
            true: 'opacity-40 pointer-events-none cursor-not-allowed',
            false: 'text-neutral-700 hover:bg-neutral-100 cursor-pointer',
         },
      },
   }),
   initial_btn: tv({
      base: 'inline-flex items-center gap-1.5 px-2.5 py-1 text-11 font-semibold rounded-full border transition-colors cursor-pointer whitespace-nowrap',
      variants: {
         selected: {
            true: 'bg-primary-100 text-primary-800 border-primary-300',
            false: 'bg-neutral-50 text-neutral-600 border-utility-300 hover:bg-neutral-100 hover:text-neutral-900',
         },
      },
   }),
   source_badge: tv({
      base: 'inline-flex items-center gap-1 px-2.5 py-0.5 text-11 font-semibold rounded-full border whitespace-nowrap',
      variants: {
         source: {
            inherited: 'bg-neutral-100 text-neutral-700 border-utility-300',
            override: 'bg-primary-100 text-primary-800 border-primary-200',
            disabled_override: 'bg-error-50 text-error-700 border-error-200',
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
   action_btn: tv({
      base: 'inline-flex items-center justify-center gap-2 px-primary py-2 text-13 font-semibold rounded-primary transition-colors cursor-pointer shrink-0',
      variants: {
         tone: {
            primary: 'text-neutral-50 bg-neutral-900 hover:bg-neutral-950',
            accent: 'text-neutral-50 bg-primary-600 hover:bg-primary-700',
            outline: 'text-neutral-700 bg-neutral-50 border border-utility-300 hover:bg-neutral-100',
            danger_subtle: 'text-error-700 bg-error-50 border border-error-200 hover:bg-error-100',
         },
         disabled: {
            true: 'opacity-50 pointer-events-none cursor-not-allowed',
            false: '',
         },
      },
      defaultVariants: {
         tone: 'primary',
         disabled: false,
      },
   }),
   pool_row: tv({
      base: 'flex items-center justify-between gap-3 p-3 rounded-primary border transition-colors',
      variants: {
         assigned: {
            true: 'bg-primary-100/35 border-primary-200',
            false: 'bg-neutral-50 border-utility-200 hover:bg-neutral-100/60',
         },
      },
   }),
};

export const useStyle = {
   root: {
      wrapper: 'flex flex-col gap-secondary',
   },
   header: {
      row: 'flex flex-col lg:flex-row lg:items-end justify-between gap-primary',
      left: 'flex flex-col gap-2',
      back_link:
         'inline-flex items-center gap-1.5 text-13 font-semibold text-primary-600 hover:text-primary-800 transition-colors w-fit',
      title: 'text-22 font-bold text-neutral-950',
      subtitle: 'text-14 text-neutral-600',
      selector_box: 'flex flex-col gap-1.5 min-w-[16rem]',
      selector_label: 'text-12 font-semibold text-neutral-600',
      selector:
         'w-full px-3 py-2 text-13 font-semibold text-neutral-900 bg-neutral-50 border border-utility-300 rounded-primary focus:border-primary-500 cursor-pointer',
   },
   empty_card: {
      wrapper:
         'flex flex-col items-center justify-center gap-3 py-16 px-secondary text-center bg-neutral-50 border border-utility-300 rounded-secondary shadow-xs',
      icon_box: 'flex items-center justify-center size-12 rounded-secondary bg-neutral-100 text-neutral-500',
      title: 'text-18 font-bold text-neutral-950',
      desc: 'max-w-[30rem] text-14 text-neutral-600',
   },
   banner: {
      wrapper:
         'flex flex-col sm:flex-row sm:items-center justify-between gap-primary p-primary sm:p-secondary bg-warning-50 border border-warning-200 rounded-secondary',
      left: 'flex items-start gap-3',
      icon: 'text-warning-700 shrink-0 mt-0.5',
      text: 'flex flex-col gap-1',
      title: 'text-15 font-bold text-warning-950',
      desc: 'text-13 text-warning-900',
   },
   section: {
      card: 'flex flex-col gap-primary p-primary sm:p-secondary bg-neutral-50 border border-utility-300 rounded-secondary shadow-xs',
      header: 'flex flex-col sm:flex-row sm:items-center justify-between gap-primary pb-primary border-b border-utility-200',
      header_text: 'flex flex-col gap-1',
      title: 'text-16 font-bold text-neutral-950',
      desc: 'text-13 text-neutral-600',
      action_btn: themes.action_btn,
   },
   columns: {
      grid: 'grid grid-cols-1 xl:grid-cols-2 gap-secondary',
      pane: 'flex flex-col gap-3',
      pane_heading: 'text-13 font-bold uppercase text-neutral-600',
      list: 'flex flex-col gap-2',
      assigned_row:
         'flex flex-wrap items-center justify-between gap-3 p-3 bg-neutral-100/60 border border-utility-300 rounded-primary',
      assigned_left: 'flex items-center gap-2.5 min-w-0',
      order_group: 'inline-flex items-center gap-1 shrink-0',
      order_num: 'w-5 text-center text-12 font-bold text-neutral-500',
      reorder_btn: themes.reorder_btn,
      col_info: 'flex flex-col gap-0.5 min-w-0',
      col_meta: 'text-11 font-mono text-neutral-500',
      assigned_right: 'flex flex-wrap items-center gap-2',
      initial_btn: themes.initial_btn,
      remove_btn:
         'inline-flex items-center gap-1 px-2.5 py-1 text-12 font-medium text-error-700 bg-neutral-50 border border-error-200 rounded-primary hover:bg-error-50 transition-colors cursor-pointer',
      add_btn:
         'inline-flex items-center gap-1 px-2.5 py-1 text-12 font-semibold text-primary-700 bg-primary-100/70 border border-primary-200 rounded-primary hover:bg-primary-100 transition-colors cursor-pointer',
      pool_row: themes.pool_row,
      pill: 'inline-flex items-center gap-1.5 px-2.5 py-1 text-12 font-semibold text-neutral-50 rounded-full shadow-2xs',
      pill_dot: 'size-2 rounded-full bg-neutral-50/85 shrink-0',
      empty_note: 'p-primary text-13 text-neutral-500 bg-neutral-100/50 border border-dashed border-utility-300 rounded-primary',
   },
   transitions: {
      scroll: 'overflow-x-auto',
      table: 'w-full text-left border-collapse whitespace-nowrap',
      thead: 'bg-neutral-100 border-b border-utility-300',
      th: 'px-3.5 py-2.5 text-11 font-bold uppercase text-neutral-600',
      th_right: 'px-3.5 py-2.5 text-11 font-bold uppercase text-neutral-600 text-right',
      tbody: 'divide-y divide-neutral-200',
      tr: 'hover:bg-neutral-100/50 transition-colors',
      td: 'px-3.5 py-3 align-middle text-13 text-neutral-700',
      td_right: 'px-3.5 py-3 align-middle text-right',
      direction_row: 'inline-flex items-center gap-2',
      direction_arrow: 'text-neutral-400 shrink-0',
      source_badge: themes.source_badge,
      chip_group: 'flex flex-wrap items-center gap-1.5',
      role_chip:
         'inline-flex items-center gap-1.5 px-2 py-0.5 text-11 font-semibold text-neutral-700 bg-neutral-100 border border-utility-300 rounded-full',
      role_dot: 'size-2 rounded-full shrink-0',
      field_chip:
         'inline-flex items-center gap-1 px-2 py-0.5 text-11 font-semibold text-warning-800 bg-warning-100 border border-warning-200 rounded-full',
      direct_chip:
         'inline-flex items-center gap-1 px-2 py-0.5 text-11 font-semibold text-success-800 bg-success-50 border border-success-200 rounded-full',
      actions_row: 'inline-flex items-center justify-end gap-1.5',
      small_btn:
         'inline-flex items-center gap-1 px-2.5 py-1 text-12 font-semibold text-neutral-700 bg-neutral-50 border border-utility-300 rounded-primary hover:bg-neutral-100 transition-colors cursor-pointer',
      revert_btn:
         'inline-flex items-center gap-1 px-2.5 py-1 text-12 font-semibold text-error-700 bg-error-50 border border-error-200 rounded-primary hover:bg-error-100 transition-colors cursor-pointer',
      empty: 'py-10 text-center text-13 text-neutral-500',
   },
   modal: {
      locked_pair:
         'flex flex-wrap items-center gap-2.5 p-3 bg-neutral-100/80 border border-utility-300 rounded-primary sm:col-span-2',
      choice_section: 'flex flex-col gap-2 sm:col-span-2',
      choice_header: 'flex items-center justify-between gap-2',
      choice_label: 'text-13 font-medium text-neutral-800',
      choice_hint: 'text-12 text-neutral-500 leading-relaxed',
      choice_error: 'text-12 font-medium text-error-600',
      choice_row: 'flex flex-wrap items-center gap-2',
      check_chip: themes.check_chip,
      checkbox: 'size-4 accent-neutral-900 cursor-pointer shrink-0',
      prompt_section: 'grid grid-cols-1 sm:grid-cols-2 gap-primary sm:col-span-2 pt-2 border-t border-utility-200',
      toggle_box:
         'flex items-center gap-2.5 p-3 bg-neutral-100/70 border border-utility-300 rounded-primary sm:col-span-2 cursor-pointer',
      toggle_label: 'text-13 font-semibold text-neutral-900',
   },
};
