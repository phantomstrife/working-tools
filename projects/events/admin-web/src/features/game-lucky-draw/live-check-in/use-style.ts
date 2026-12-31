import { tv } from 'tailwind-variants';

const themes = {
   root_wrapper: tv({
      base: 'flex flex-col bg-neutral-50 border border-utility-300 rounded-secondary shadow-sm overflow-hidden min-w-0',
   }),
   live_dot: tv({
      base: 'size-2 rounded-full shrink-0',
      variants: {
         connected: {
            true: 'bg-success-500 animate-pulse',
            false: 'bg-warning-500',
         },
      },
      defaultVariants: {
         connected: false,
      },
   }),
   live_pill: tv({
      base: 'inline-flex items-center gap-1.5 px-2.5 py-0.5 text-11 font-semibold rounded-full border shrink-0',
      variants: {
         connected: {
            true: 'bg-success-50 text-success-700 border-success-200',
            false: 'bg-warning-50 text-warning-700 border-warning-200',
         },
      },
      defaultVariants: {
         connected: false,
      },
   }),
   sound_btn: tv({
      base: 'inline-flex items-center gap-1.5 px-3 py-1.5 text-12 font-semibold rounded-primary border transition-colors cursor-pointer shrink-0',
      variants: {
         active: {
            true: 'bg-primary-100/60 text-primary-800 border-primary-300 hover:bg-primary-100',
            false: 'bg-neutral-50 text-neutral-700 border-utility-300 hover:bg-neutral-100 hover:text-neutral-950',
         },
      },
      defaultVariants: {
         active: false,
      },
   }),
   filter_chip: tv({
      base: 'inline-flex items-center gap-1.5 px-3 h-9 text-12 font-semibold rounded-primary border transition-colors cursor-pointer whitespace-nowrap',
      variants: {
         active: {
            true: 'bg-neutral-900 text-neutral-50 border-neutral-900',
            false: 'bg-neutral-50 text-neutral-700 border-utility-300 hover:bg-neutral-100 hover:text-neutral-950',
         },
      },
      defaultVariants: {
         active: false,
      },
   }),
   row_card: tv({
      base: 'absolute inset-x-0 flex flex-col justify-between px-3.5 py-2.5 rounded-primary border transition-colors overflow-hidden',
      variants: {
         fresh: {
            true: 'bg-success-50/80 border-success-300 shadow-2xs',
            false: 'bg-neutral-50 border-utility-200 hover:border-utility-300',
         },
      },
      defaultVariants: {
         fresh: false,
      },
   }),
   method_badge: tv({
      base: 'inline-flex items-center gap-1 px-2 py-0.5 text-11 font-semibold rounded-primary border shrink-0',
      variants: {
         method: {
            QR_SCAN: 'bg-primary-100/50 text-primary-800 border-primary-200',
            MANUAL_SEARCH: 'bg-neutral-100 text-neutral-700 border-utility-300',
         },
      },
      defaultVariants: {
         method: 'QR_SCAN',
      },
   }),
   load_more_btn: tv({
      base: 'inline-flex items-center justify-center gap-1.5 px-4 py-2 text-12 font-semibold rounded-primary border border-utility-300 bg-neutral-50 text-neutral-800 hover:bg-neutral-100 transition-colors cursor-pointer',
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
      wrapper: themes.root_wrapper,
   },
   header: {
      wrapper:
         'flex flex-wrap items-center justify-between gap-3 px-primary sm:px-[calc(var(--spacing-primary)*5/4)] py-primary bg-neutral-100/30 border-b border-utility-300',
      title_group: 'flex flex-wrap items-center gap-2.5 min-w-0',
      title: 'text-16 font-bold text-neutral-900',
      live_pill: themes.live_pill,
      live_dot: themes.live_dot,
      actions: 'flex items-center gap-2 shrink-0',
      sound_btn: themes.sound_btn,
   },
   stats: {
      wrapper:
         'grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3 px-primary sm:px-[calc(var(--spacing-primary)*5/4)] py-3 bg-neutral-50 border-b border-utility-200',
      item: 'flex flex-col gap-1 px-3 py-2.5 bg-neutral-100/60 border border-utility-200 rounded-primary min-w-0',
      label: 'text-11 font-semibold uppercase tracking-wider text-neutral-500 truncate',
      value: 'text-20 font-bold text-neutral-950 leading-none',
      value_success: 'text-20 font-bold text-success-600 leading-none',
      rate_row: 'flex items-center justify-between gap-2',
      progress_track: 'w-full h-1.5 bg-neutral-200 rounded-full overflow-hidden mt-1',
      progress_fill: 'h-full bg-success-500 transition-all duration-300',
   },
   controls: {
      wrapper:
         'flex flex-col gap-2.5 px-primary sm:px-[calc(var(--spacing-primary)*5/4)] py-3 bg-neutral-50 border-b border-utility-300',
      top_row: 'flex flex-col lg:flex-row lg:items-center gap-2.5',
      search_box:
         'flex-1 flex items-center gap-2.5 px-3 h-10 bg-neutral-100 border border-utility-300 rounded-primary focus-within:border-primary-500 focus-within:bg-neutral-50 transition-colors min-w-0',
      search_icon: 'size-4 text-neutral-400 shrink-0',
      search_input: 'w-full min-w-0 text-13 text-neutral-950 bg-transparent placeholder:text-neutral-400',
      clear_btn: 'text-neutral-400 hover:text-neutral-700 cursor-pointer shrink-0',
      chips_row: 'flex flex-wrap items-center gap-1.5',
      filter_chip: themes.filter_chip,
      filter_summary: 'flex items-center justify-between gap-2 text-12 text-neutral-500',
      reset_filters_btn: 'text-12 font-semibold text-primary-600 hover:text-primary-800 cursor-pointer',
   },
   feed: {
      outer: 'relative flex flex-col bg-neutral-100/40',
      unread_pill: [
         'absolute top-3 left-1/2 -translate-x-1/2 z-10 inline-flex items-center gap-1.5 px-3.5 py-1.5',
         'text-12 font-bold text-neutral-50 bg-primary-600 hover:bg-primary-700 rounded-full shadow-md cursor-pointer transition-colors',
      ].join(' '),
      viewport: 'overflow-y-auto px-primary sm:px-[calc(var(--spacing-primary)*5/4)] py-3 h-135',
      runway: 'relative w-full',
      empty_state:
         'flex flex-col items-center justify-center gap-2 h-80 px-primary text-center text-14 font-medium text-neutral-500',
      loading_spinner: 'size-5 text-primary-600 animate-spin',
      row_card: themes.row_card,
      row_top: 'flex items-center justify-between gap-3 min-w-0',
      row_name_group: 'flex items-center gap-2 min-w-0',
      row_name: 'text-14 font-bold text-neutral-950 truncate',
      fresh_badge:
         'inline-flex items-center px-1.5 py-0.5 text-10 font-bold uppercase bg-success-600 text-neutral-50 rounded-primary shrink-0',
      ticket_badge:
         'inline-flex px-2 py-0.5 font-mono text-12 font-bold text-neutral-800 bg-neutral-100 border border-utility-300 rounded-primary shrink-0',
      row_time_line: 'flex items-center justify-between gap-3 min-w-0 text-12 text-neutral-500',
      time_left: 'flex items-center gap-1.5 min-w-0 truncate',
      time_exact: 'font-mono font-semibold text-neutral-700 shrink-0',
      time_relative: 'text-neutral-500 truncate',
      badges_right: 'flex items-center gap-1.5 shrink-0',
      method_badge: themes.method_badge,
      accommodation_badge:
         'inline-flex items-center gap-1 px-2 py-0.5 text-11 font-semibold bg-warning-50 text-warning-800 border border-warning-200 rounded-primary shrink-0',
      row_org_line: 'flex items-center gap-1.5 min-w-0 text-12 text-neutral-600',
      org_icon: 'size-3.5 text-neutral-400 shrink-0',
      org_text: 'truncate',
      row_extra_line: 'flex items-center gap-2 min-w-0 pt-0.5',
      rep_pill:
         'inline-flex items-center gap-1 px-2 py-0.5 text-11 font-medium text-info-800 bg-info-50 border border-info-200 rounded-primary truncate max-w-full',
      sale_pill:
         'inline-flex items-center gap-1 px-2 py-0.5 text-11 font-medium text-question-800 bg-question-50 border border-question-200 rounded-primary truncate shrink-0 max-w-64',
      footer:
         'flex flex-col sm:flex-row items-center justify-between gap-2.5 px-primary sm:px-[calc(var(--spacing-primary)*5/4)] py-3 bg-neutral-100/60 border-t border-utility-300',
      footer_meta: 'text-13 text-neutral-500',
      load_more_btn: themes.load_more_btn,
   },
};
