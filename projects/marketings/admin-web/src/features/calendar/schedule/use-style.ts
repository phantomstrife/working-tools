import { tv } from 'tailwind-variants';

const themes = {
   layout_btn: tv({
      base: 'inline-flex items-center gap-1.5 px-3 py-1.5 text-12 font-semibold rounded-primary transition-colors cursor-pointer',
      variants: {
         active: {
            true: 'bg-neutral-900 text-neutral-50',
            false: 'bg-neutral-50 text-neutral-700 border border-utility-300 hover:bg-neutral-100',
         },
      },
      defaultVariants: {
         active: false,
      },
   }),
   layer_toggle: tv({
      base: 'inline-flex items-center gap-1.5 px-2.5 py-1 text-12 font-semibold rounded-full border transition-colors cursor-pointer',
      variants: {
         kind: {
            span: '',
            air: '',
         },
         active: {
            true: '',
            false: 'bg-neutral-100 border-utility-300 text-neutral-400',
         },
      },
      compoundVariants: [
         {
            kind: 'span',
            active: true,
            class: 'bg-primary-100 border-primary-300 text-primary-900',
         },
         {
            kind: 'air',
            active: true,
            class: 'bg-info-100 border-info-300 text-info-900',
         },
      ],
      defaultVariants: {
         kind: 'span',
         active: true,
      },
   }),
   day_cell: tv({
      base: 'flex flex-col gap-1 min-h-32 p-1.5 border-r border-b border-utility-200 transition-colors min-w-0',
      variants: {
         inMonth: {
            true: 'bg-neutral-50',
            false: 'bg-neutral-100/60',
         },
         today: {
            true: 'bg-primary-100/25',
            false: '',
         },
      },
      defaultVariants: {
         inMonth: true,
         today: false,
      },
   }),
   day_number: tv({
      base: 'inline-flex items-center justify-center size-6 text-12 font-semibold rounded-full',
      variants: {
         today: {
            true: 'bg-primary-600 text-neutral-50 font-bold',
            false: 'text-neutral-800',
         },
         inMonth: {
            true: '',
            false: 'text-neutral-400',
         },
      },
      defaultVariants: {
         today: false,
         inMonth: true,
      },
   }),
   span_pill: tv({
      base: 'flex items-center gap-1 w-full px-1.5 py-0.5 text-11 font-semibold text-neutral-950 border transition-opacity hover:opacity-85 cursor-pointer truncate',
      variants: {
         edge: {
            single: 'rounded-primary',
            start: 'rounded-l-primary rounded-r-none border-r-0',
            middle: 'rounded-none border-x-0',
            end: 'rounded-r-primary rounded-l-none border-l-0',
         },
         overdue: {
            true: 'bg-error-50 border-error-300 text-error-900',
            false: 'bg-neutral-100 border-utility-300',
         },
      },
      defaultVariants: {
         edge: 'single',
         overdue: false,
      },
   }),
   milestone_badge: tv({
      base: 'inline-flex items-center gap-1 px-2 py-0.5 text-11 font-semibold rounded-full shrink-0',
      variants: {
         kind: {
            start: 'bg-primary-100 text-primary-800',
            deadline: 'bg-warning-100 text-warning-900',
            air_date: 'bg-info-100 text-info-900',
         },
         overdue: {
            true: 'bg-error-100 text-error-800',
            false: '',
         },
      },
      defaultVariants: {
         kind: 'start',
         overdue: false,
      },
   }),
};

export const useStyle = {
   root: {
      wrapper: 'flex flex-col gap-secondary min-w-0',
   },
   header: {
      row: 'flex flex-col lg:flex-row lg:items-center justify-between gap-primary',
      text: 'flex flex-col gap-1',
      title_row: 'flex flex-wrap items-center gap-2',
      title: 'text-22 font-bold text-neutral-950',
      subtitle: 'text-14 text-neutral-600',
      actions: 'flex flex-wrap items-center gap-2',
      team_select:
         'px-3 py-2 text-13 font-semibold text-neutral-900 bg-neutral-50 border border-utility-300 rounded-primary cursor-pointer',
      kanban_link:
         'inline-flex items-center gap-1.5 px-3 py-2 text-12 font-semibold text-neutral-800 bg-neutral-50 border border-utility-300 rounded-primary hover:bg-neutral-100 transition-colors',
      layout_group: 'inline-flex items-center gap-1.5',
      layout_btn: themes.layout_btn,
   },
   stats: {
      grid: 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-primary',
      card: 'flex items-start justify-between gap-3 p-primary bg-neutral-50 border border-utility-300 rounded-secondary shadow-xs',
      content: 'flex flex-col gap-0.5 min-w-0',
      label: 'text-11 font-semibold uppercase tracking-wide text-neutral-500',
      value: 'text-24 font-bold text-neutral-950',
      subtext: 'text-12 text-neutral-500 truncate',
      icon_box:
         'flex size-9 items-center justify-center text-info-700 bg-info-100 rounded-primary shrink-0',
   },
   toolbar: {
      card: 'flex flex-col gap-3 p-primary bg-neutral-50 border border-utility-300 rounded-secondary',
      top_row: 'flex flex-col md:flex-row md:items-center justify-between gap-3',
      nav_group: 'flex items-center gap-2',
      nav_btn:
         'inline-flex items-center justify-center h-8 px-2.5 text-12 font-semibold text-neutral-800 bg-neutral-50 border border-utility-300 rounded-primary hover:bg-neutral-100 transition-colors cursor-pointer',
      month_title: 'text-16 font-bold text-neutral-950 capitalize px-2',
      layers_group: 'flex flex-wrap items-center gap-2',
      layer_toggle: themes.layer_toggle,
      overdue_legend:
         'inline-flex items-center gap-1.5 px-2.5 py-1 text-11 font-semibold text-error-800 bg-error-100 rounded-full',
      filters_row: 'flex flex-wrap items-center gap-2 pt-2 border-t border-utility-200',
      search_input:
         'w-full sm:max-w-xs px-3 py-1.5 text-13 text-neutral-900 bg-neutral-100/70 border border-utility-300 rounded-primary focus:border-primary-500',
      filter_select:
         'px-2.5 py-1.5 text-12 font-medium text-neutral-800 bg-neutral-50 border border-utility-300 rounded-primary cursor-pointer',
   },
   empty: {
      card: 'flex flex-col items-center justify-center gap-3 p-secondary text-center bg-neutral-50 border border-utility-300 rounded-secondary',
      title: 'text-16 font-bold text-neutral-900',
      subtitle: 'text-13 text-neutral-600 max-w-md',
   },
   grid: {
      card: 'overflow-x-auto bg-neutral-50 border border-utility-300 rounded-secondary shadow-xs',
      inner: 'min-w-[54rem]',
      head_row: 'grid grid-cols-[3.25rem_repeat(7,minmax(0,1fr))] bg-neutral-100 border-b border-utility-300',
      week_head: 'flex items-center justify-center py-2.5 text-11 font-bold uppercase text-neutral-500 border-r border-utility-200',
      day_head: 'py-2.5 px-2 text-center text-12 font-bold uppercase tracking-wide text-neutral-700 border-r border-utility-200 last:border-r-0',
      week_row: 'grid grid-cols-[3.25rem_repeat(7,minmax(0,1fr))]',
      week_num_cell:
         'flex items-start justify-center pt-2 text-11 font-bold text-neutral-500 bg-neutral-100/70 border-r border-b border-utility-200',
      day_cell: themes.day_cell,
      day_top: 'flex items-center justify-between gap-1 mb-0.5',
      day_number: themes.day_number,
      air_dot_count:
         'inline-flex items-center gap-0.5 px-1.5 py-0.5 text-10 font-bold text-info-800 bg-info-100 rounded-full',
      events_list: 'flex flex-col gap-1 min-w-0',
      span_pill: themes.span_pill,
      color_dot: 'size-2 rounded-full shrink-0',
      span_title: 'truncate',
      air_pill:
         'flex items-center gap-1 w-full px-1.5 py-0.5 text-11 font-bold text-info-950 bg-info-100 border border-info-300 rounded-primary hover:bg-info-200 transition-colors cursor-pointer truncate',
      more_btn:
         'w-full text-left px-1.5 py-0.5 text-11 font-semibold text-primary-700 hover:bg-primary-100/60 rounded-primary transition-colors cursor-pointer',
   },
   agenda: {
      empty: 'p-secondary text-center text-14 text-neutral-500 bg-neutral-50 border border-utility-300 rounded-secondary',
      list: 'flex flex-col gap-primary',
      day_card: 'flex flex-col gap-2.5 p-primary bg-neutral-50 border border-utility-300 rounded-secondary shadow-xs',
      day_header: 'flex items-center justify-between gap-2 pb-2 border-b border-utility-200',
      day_title: 'text-14 font-bold text-neutral-950',
      today_tag: 'px-2 py-0.5 text-11 font-bold text-primary-800 bg-primary-100 rounded-full',
      entries: 'flex flex-col gap-2',
      entry_btn:
         'flex flex-col sm:flex-row sm:items-center justify-between gap-2 w-full p-2.5 text-left bg-neutral-100/50 border border-utility-200 rounded-primary hover:border-neutral-400 transition-colors cursor-pointer',
      entry_left: 'flex flex-wrap items-center gap-2 min-w-0',
      milestone_badge: themes.milestone_badge,
      entry_title: 'text-13 font-bold text-neutral-950 truncate',
      entry_right: 'flex flex-wrap items-center gap-2 text-12 text-neutral-600 shrink-0',
      col_pill:
         'inline-flex items-center gap-1.5 px-2 py-0.5 text-11 font-semibold text-neutral-900 bg-neutral-50 border border-utility-200 rounded-full',
   },
   modal: {
      body: 'flex flex-col gap-primary p-primary sm:p-secondary',
      dates_grid: 'grid grid-cols-1 sm:grid-cols-3 gap-3',
      date_card: 'flex flex-col gap-1 p-3 bg-neutral-100/60 border border-utility-200 rounded-primary',
      air_card: 'flex flex-col gap-1 p-3 bg-info-50 border border-info-300 rounded-primary',
      date_label: 'text-11 font-semibold uppercase tracking-wide text-neutral-500',
      date_val: 'text-14 font-bold text-neutral-950',
      air_edit_row: 'flex flex-wrap items-center gap-2 mt-1',
      date_input:
         'px-2.5 py-1.5 text-12 text-neutral-900 bg-neutral-50 border border-utility-300 rounded-primary',
      save_btn:
         'px-3 py-1.5 text-12 font-semibold text-neutral-50 bg-neutral-900 rounded-primary hover:bg-neutral-950 transition-colors cursor-pointer',
      meta_row: 'flex flex-wrap items-center gap-2',
      desc_box:
         'p-3 text-13 text-neutral-800 bg-neutral-50 border border-utility-200 rounded-primary whitespace-pre-wrap leading-relaxed',
      section: 'flex flex-col gap-1.5',
      section_label: 'text-11 font-semibold uppercase tracking-wide text-neutral-500',
      loading_row: 'inline-flex items-center gap-2 py-3 text-13 text-neutral-500',
      spinner: 'animate-spin',
      day_section_list: 'flex flex-col gap-2',
   },
};
