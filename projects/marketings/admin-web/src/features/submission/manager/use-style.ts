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
   status_select: tv({
      base: 'px-2.5 py-1 text-12 font-semibold text-neutral-900 bg-neutral-50 border border-utility-300 rounded-primary cursor-pointer hover:border-neutral-500 transition-colors',
      variants: {
         disabled: {
            true: 'opacity-60 pointer-events-none cursor-not-allowed',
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
      wrapper: 'flex flex-col gap-secondary',
   },
   header: {
      row: 'flex flex-col sm:flex-row sm:items-center justify-between gap-primary',
      text: 'flex flex-col gap-1',
      title_row: 'flex flex-wrap items-center gap-2',
      title: 'text-22 font-bold text-neutral-950',
      subtitle: 'text-14 text-neutral-600',
      actions: 'flex flex-wrap items-center gap-2',
      layout_group: 'inline-flex items-center gap-1.5',
      layout_btn: themes.layout_btn,
      create_btn: themes.create_btn,
   },
   banner: {
      warning:
         'flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-primary bg-warning-50 border border-warning-300 rounded-secondary text-13 text-warning-900',
      text_group: 'flex items-start gap-2.5',
      link: 'inline-flex items-center gap-1 font-semibold underline shrink-0 hover:text-neutral-950',
   },
   stats: {
      grid: 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-primary',
      card: 'flex items-start justify-between gap-3 p-primary bg-neutral-50 border border-utility-300 rounded-secondary shadow-xs',
      content: 'flex flex-col gap-0.5 min-w-0',
      label: 'text-11 font-semibold uppercase tracking-wide text-neutral-500',
      value: 'text-24 font-bold text-neutral-950',
      subtext: 'text-12 text-neutral-500 truncate',
      icon_box:
         'flex size-9 items-center justify-center text-primary-600 bg-primary-100 rounded-primary shrink-0',
   },
   cell: {
      event_wrap: 'flex flex-col gap-1 min-w-0 max-w-xs',
      event_btn: 'text-left text-13 font-semibold text-neutral-950 hover:text-primary-600 transition-colors cursor-pointer truncate',
      brief_preview: 'text-12 text-neutral-500 line-clamp-1',
      date_wrap: 'flex flex-col gap-1',
      date_text: 'text-13 font-semibold text-neutral-900 whitespace-nowrap',
      week_badge:
         'inline-flex w-fit items-center gap-1 px-2 py-0.5 text-11 font-semibold text-info-800 bg-info-100 rounded-full whitespace-nowrap',
      option_pill:
         'inline-flex w-fit items-center gap-1.5 px-2.5 py-0.5 text-12 font-medium text-neutral-900 bg-neutral-100 border border-utility-200 rounded-full whitespace-nowrap',
      color_dot: 'size-2 rounded-full shrink-0',
      person_wrap: 'flex flex-col gap-0.5 min-w-0',
      person_name: 'text-13 font-medium text-neutral-900 truncate',
      person_meta: 'text-11 text-neutral-500 truncate',
      status_select: themes.status_select,
      notes_badge:
         'inline-flex w-fit items-center gap-1 px-2 py-0.5 text-11 font-semibold text-question-800 bg-question-100 rounded-full',
      actions_row: 'inline-flex items-center justify-end gap-1.5',
      view_btn:
         'inline-flex items-center justify-center size-8 text-neutral-700 bg-neutral-50 border border-utility-300 rounded-primary hover:bg-neutral-100 hover:text-neutral-950 transition-colors cursor-pointer',
   },
   weekly: {
      controls:
         'flex flex-col lg:flex-row lg:items-center justify-between gap-3 p-primary bg-neutral-50 border border-utility-300 rounded-secondary',
      search_wrap: 'relative flex-1 min-w-0',
      search_input:
         'w-full px-3 py-2 text-13 text-neutral-900 bg-neutral-100/70 border border-utility-300 rounded-primary focus:border-primary-500',
      filters_wrap: 'flex flex-wrap items-center gap-2',
      filter_select:
         'px-2.5 py-2 text-12 font-medium text-neutral-800 bg-neutral-50 border border-utility-300 rounded-primary cursor-pointer',
      empty: 'p-secondary text-center text-14 text-neutral-500 bg-neutral-50 border border-utility-300 rounded-secondary',
      groups: 'flex flex-col gap-secondary',
      group_card: 'flex flex-col gap-primary p-primary bg-neutral-50 border border-utility-300 rounded-secondary shadow-xs',
      group_header: 'flex items-center justify-between gap-3 pb-2 border-b border-utility-200',
      group_title_row: 'flex items-center gap-2',
      group_title: 'text-15 font-bold text-neutral-950',
      group_count: 'px-2 py-0.5 text-11 font-semibold text-neutral-700 bg-neutral-200 rounded-full',
      cards_grid: 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-primary',
      item_card:
         'flex flex-col justify-between gap-3 p-primary bg-neutral-100/50 border border-utility-200 rounded-primary hover:border-neutral-400 transition-colors',
      item_top: 'flex items-start justify-between gap-2',
      item_title:
         'text-left text-14 font-bold text-neutral-950 hover:text-primary-600 transition-colors cursor-pointer line-clamp-2',
      item_brief: 'text-12 text-neutral-600 line-clamp-2 leading-relaxed',
      pills_row: 'flex flex-wrap items-center gap-1.5',
      item_footer: 'flex items-center justify-between gap-2 pt-2 border-t border-utility-200',
      item_meta: 'text-11 text-neutral-500 truncate',
   },
   form: {
      input: 'w-full text-13 text-neutral-900 bg-transparent border-0',
      select: 'w-full text-13 text-neutral-900 bg-transparent border-0 cursor-pointer',
      textarea: 'w-full min-h-28 text-13 text-neutral-900 bg-transparent border-0 resize-y',
      week_preview:
         'inline-flex items-center gap-1.5 mt-1 px-2.5 py-0.5 text-11 font-semibold text-info-800 bg-info-100 rounded-full',
   },
   detail: {
      body: 'flex flex-col gap-primary p-primary sm:p-secondary',
      top_meta: 'flex flex-wrap items-center gap-2',
      grid: 'grid grid-cols-1 sm:grid-cols-2 gap-3 p-primary bg-neutral-100/60 border border-utility-200 rounded-primary',
      field: 'flex flex-col gap-1',
      label: 'text-11 font-semibold uppercase tracking-wide text-neutral-500',
      value: 'text-13 font-semibold text-neutral-900',
      brief_section: 'flex flex-col gap-1.5',
      brief_box:
         'p-primary text-13 text-neutral-800 bg-neutral-50 border border-utility-200 rounded-primary whitespace-pre-wrap leading-relaxed',
      status_bar:
         'flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-primary bg-primary-100/40 border border-primary-200 rounded-primary',
      status_label: 'text-13 font-semibold text-neutral-900',
   },
};
