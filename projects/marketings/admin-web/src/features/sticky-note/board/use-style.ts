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
   create_btn: tv({
      base: 'inline-flex items-center gap-2 px-primary py-2 text-13 font-semibold text-neutral-50 bg-neutral-900 rounded-primary hover:bg-neutral-950 transition-colors cursor-pointer shrink-0',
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
   check_btn: tv({
      base: 'inline-flex items-center gap-1.5 px-2 py-1 text-11 font-semibold rounded-primary border transition-colors cursor-pointer shrink-0',
      variants: {
         checked: {
            true: 'bg-success-100 border-success-300 text-success-800 hover:bg-success-200',
            false: 'bg-neutral-50 border-utility-300 text-neutral-600 hover:bg-neutral-100',
         },
         disabled: {
            true: 'opacity-50 pointer-events-none',
            false: '',
         },
      },
      defaultVariants: {
         checked: false,
         disabled: false,
      },
   }),
   status_select: tv({
      base: 'px-2 py-1 text-12 font-semibold text-neutral-900 bg-neutral-50 border border-utility-300 rounded-primary cursor-pointer hover:border-neutral-500 transition-colors',
      variants: {
         disabled: {
            true: 'opacity-60 pointer-events-none',
            false: '',
         },
      },
      defaultVariants: {
         disabled: false,
      },
   }),
   icon_btn: tv({
      base: 'inline-flex items-center justify-center size-8 rounded-primary border border-utility-300 bg-neutral-50 text-neutral-700 hover:bg-neutral-100 hover:text-neutral-950 transition-colors cursor-pointer',
      variants: {
         danger: {
            true: 'hover:bg-error-50 hover:border-error-300 hover:text-error-700',
            false: '',
         },
         accent: {
            true: 'text-primary-700 border-primary-200 bg-primary-100/50 hover:bg-primary-100',
            false: '',
         },
      },
      defaultVariants: {
         danger: false,
         accent: false,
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
      title_row: 'flex items-center gap-2',
      title: 'text-22 font-bold text-neutral-950',
      private_badge:
         'inline-flex items-center gap-1 px-2.5 py-0.5 text-11 font-semibold text-question-800 bg-question-100 rounded-full',
      subtitle: 'text-14 text-neutral-600',
      actions: 'flex flex-wrap items-center gap-2',
      layout_group: 'inline-flex items-center gap-1.5',
      layout_btn: themes.layout_btn,
      create_btn: themes.create_btn,
   },
   banner: {
      info: 'flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-primary bg-info-50 border border-info-300 rounded-secondary text-13 text-info-950',
      warning:
         'flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-primary bg-warning-50 border border-warning-300 rounded-secondary text-13 text-warning-900',
      text_group: 'flex items-center gap-2',
      reset_btn:
         'px-3 py-1 text-12 font-semibold text-info-900 bg-neutral-50 border border-info-300 rounded-primary hover:bg-info-100 transition-colors cursor-pointer shrink-0',
      link: 'font-semibold underline shrink-0 hover:text-neutral-950',
   },
   stats: {
      grid: 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-primary',
      card: 'flex items-start justify-between gap-3 p-primary bg-neutral-50 border border-utility-300 rounded-secondary shadow-xs',
      content: 'flex flex-col gap-0.5 min-w-0',
      label: 'text-11 font-semibold uppercase tracking-wide text-neutral-500',
      value: 'text-24 font-bold text-neutral-950',
      subtext: 'text-12 text-neutral-500 truncate',
      icon_box:
         'flex size-9 items-center justify-center text-question-700 bg-question-100 rounded-primary shrink-0',
   },
   controls: {
      bar: 'flex flex-col lg:flex-row lg:items-center justify-between gap-3 p-primary bg-neutral-50 border border-utility-300 rounded-secondary',
      search_input:
         'w-full lg:max-w-xs px-3 py-2 text-13 text-neutral-900 bg-neutral-100/70 border border-utility-300 rounded-primary focus:border-primary-500',
      filters_wrap: 'flex flex-wrap items-center gap-2',
      filter_select:
         'px-2.5 py-2 text-12 font-medium text-neutral-800 bg-neutral-50 border border-utility-300 rounded-primary cursor-pointer',
   },
   board: {
      empty: 'p-secondary text-center text-14 text-neutral-500 bg-neutral-50 border border-utility-300 rounded-secondary',
      grid: 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-primary',
      card: 'flex flex-col justify-between bg-neutral-50 border border-utility-300 rounded-secondary shadow-xs overflow-hidden hover:border-neutral-400 transition-colors',
      accent_bar: 'h-1.5 w-full',
      body: 'flex flex-col gap-3 p-primary flex-1',
      top_row: 'flex items-center justify-between gap-2',
      check_btn: themes.check_btn,
      status_select: themes.status_select,
      parent_row: 'flex flex-wrap items-center gap-1.5',
      parent_badge:
         'inline-flex items-center gap-1 px-2 py-0.5 text-11 font-semibold text-neutral-700 bg-neutral-100 border border-utility-200 rounded-full max-w-full truncate',
      standalone_badge:
         'inline-flex items-center gap-1 px-2 py-0.5 text-11 font-semibold text-warning-800 bg-warning-100 rounded-full',
      title: 'text-15 font-bold text-neutral-950 leading-snug',
      content: 'text-13 text-neutral-700 line-clamp-3 leading-relaxed whitespace-pre-wrap',
      pills_row: 'flex flex-wrap items-center gap-1.5',
      option_pill:
         'inline-flex w-fit items-center gap-1.5 px-2.5 py-0.5 text-11 font-semibold text-neutral-900 bg-neutral-100 border border-utility-200 rounded-full whitespace-nowrap',
      color_dot: 'size-2 rounded-full shrink-0',
      detail_box: 'flex flex-col gap-1.5 p-2.5 bg-neutral-100/60 border border-utility-200 rounded-primary text-12 text-neutral-700',
      detail_line: 'flex items-start gap-1.5',
      ref_link: 'inline-flex items-center gap-1 text-12 font-semibold text-primary-600 hover:underline break-all',
      dates_row: 'flex flex-wrap items-center gap-1.5',
      date_chip:
         'inline-flex items-center gap-1 px-2 py-0.5 text-11 font-medium text-neutral-700 bg-neutral-100 rounded-primary',
      air_chip:
         'inline-flex items-center gap-1 px-2 py-0.5 text-11 font-semibold text-info-800 bg-info-100 rounded-primary',
      footer: 'flex items-center justify-between gap-2 px-primary py-2.5 bg-neutral-100/50 border-t border-utility-200',
      spawn_btn:
         'inline-flex items-center gap-1.5 px-2.5 py-1.5 text-12 font-semibold text-primary-700 bg-primary-100/70 border border-primary-200 rounded-primary hover:bg-primary-100 transition-colors cursor-pointer',
      card_actions: 'inline-flex items-center gap-1.5',
      icon_btn: themes.icon_btn,
   },
   table: {
      title_wrap: 'flex flex-col gap-0.5 max-w-xs',
      title: 'text-13 font-semibold text-neutral-950 truncate',
      sub: 'text-12 text-neutral-500 line-clamp-1',
      actions_row: 'inline-flex items-center justify-end gap-1.5',
      tasks_badge:
         'inline-flex items-center gap-1 px-2 py-0.5 text-11 font-semibold text-primary-700 bg-primary-100 rounded-full',
   },
   form: {
      input: 'w-full text-13 text-neutral-900 bg-transparent border-0',
      select: 'w-full text-13 text-neutral-900 bg-transparent border-0 cursor-pointer',
      textarea: 'w-full min-h-20 text-13 text-neutral-900 bg-transparent border-0 resize-y',
      checkbox_row:
         'sm:col-span-2 flex items-center gap-2.5 px-3 py-2.5 bg-neutral-100/60 border border-utility-200 rounded-primary cursor-pointer',
      checkbox_label: 'text-13 font-medium text-neutral-900',
   },
   spawn: {
      context: 'flex flex-col gap-2 px-primary sm:px-secondary pt-primary',
      context_card:
         'flex flex-col gap-1.5 p-3 bg-neutral-100/70 border border-utility-200 rounded-primary',
      context_title: 'text-14 font-bold text-neutral-950',
      context_meta: 'flex flex-wrap items-center gap-2 text-12 text-neutral-600',
      existing_box: 'flex flex-col gap-1.5',
      existing_heading: 'text-12 font-semibold text-neutral-700',
      existing_list: 'flex flex-col gap-1.5 max-h-36 overflow-y-auto',
      existing_item:
         'flex items-center justify-between gap-2 px-2.5 py-1.5 text-12 bg-neutral-50 border border-utility-200 rounded-primary',
      existing_title: 'font-medium text-neutral-900 truncate',
      existing_right: 'flex items-center gap-2 shrink-0 text-11 text-neutral-600',
      workflow_warn:
         'flex items-center justify-between gap-2 p-3 text-12 text-warning-900 bg-warning-50 border border-warning-300 rounded-primary',
   },
};
