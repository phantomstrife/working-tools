import { tv } from 'tailwind-variants';

const themes = {
   column: tv({
      base: 'flex flex-col w-80 shrink-0 bg-neutral-100/80 border-2 rounded-secondary transition-all',
      variants: {
         dropState: {
            idle: 'border-utility-300',
            allowed: 'border-primary-400 bg-primary-100/30',
            allowedOver: 'border-primary-600 bg-primary-100/60 shadow-md',
            blocked: 'border-utility-200 opacity-55',
            same: 'border-utility-300',
         },
      },
      defaultVariants: {
         dropState: 'idle',
      },
   }),
   card: tv({
      base: 'flex flex-col gap-2.5 p-3 bg-neutral-50 border border-utility-200 rounded-primary shadow-xs transition-all hover:border-neutral-400',
      variants: {
         dragging: {
            true: 'opacity-45 border-primary-500',
            false: '',
         },
         moving: {
            true: 'opacity-60 pointer-events-none',
            false: '',
         },
         draggable: {
            true: 'cursor-grab active:cursor-grabbing',
            false: '',
         },
      },
      defaultVariants: {
         dragging: false,
         moving: false,
         draggable: true,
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
   priority_badge: tv({
      base: 'inline-flex items-center gap-1 px-1.5 py-0.5 text-10 font-bold uppercase tracking-wide rounded-primary border',
      variants: {
         priority: {
            urgent: 'bg-error-100 text-error-800 border-error-200',
            high: 'bg-warning-100 text-warning-800 border-warning-200',
            medium: 'bg-info-100 text-info-800 border-info-200',
            low: 'bg-neutral-100 text-neutral-600 border-utility-300',
         },
      },
      defaultVariants: {
         priority: 'medium',
      },
   }),
   type_badge: tv({
      base: 'inline-flex items-center gap-1 px-1.5 py-0.5 text-10 font-semibold rounded-primary',
      variants: {
         taskType: {
            task: 'bg-neutral-100 text-neutral-700',
            content: 'bg-info-50 text-info-700',
            design: 'bg-question-100 text-question-800',
            video: 'bg-primary-100 text-primary-800',
            review: 'bg-warning-50 text-warning-800',
            bug: 'bg-error-50 text-error-700',
         },
      },
      defaultVariants: {
         taskType: 'task',
      },
   }),
   checklist_chip: tv({
      base: 'inline-flex items-center gap-1 px-2 py-0.5 text-11 font-semibold rounded-primary',
      variants: {
         complete: {
            true: 'bg-success-100 text-success-800',
            false: 'bg-neutral-100 text-neutral-700',
         },
      },
      defaultVariants: {
         complete: false,
      },
   }),
   req_status: tv({
      base: 'inline-flex items-center gap-1.5 px-2.5 py-1 text-11 font-semibold rounded-full',
      variants: {
         satisfied: {
            true: 'bg-success-100 text-success-800',
            false: 'bg-warning-100 text-warning-800',
         },
      },
      defaultVariants: {
         satisfied: false,
      },
   }),
   col_flag: tv({
      base: 'px-1.5 py-0.5 text-10 font-semibold rounded-primary uppercase tracking-wide',
      variants: {
         kind: {
            initial: 'bg-info-100 text-info-800',
            submit: 'bg-warning-100 text-warning-800',
            terminal: 'bg-success-100 text-success-800',
         },
      },
   }),
   check_item_text: tv({
      base: 'text-13 flex-1 min-w-0 break-words',
      variants: {
         done: {
            true: 'line-through text-neutral-400',
            false: 'text-neutral-900',
         },
      },
      defaultVariants: {
         done: false,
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
      workflow_link:
         'inline-flex items-center gap-1.5 px-3 py-2 text-12 font-semibold text-neutral-800 bg-neutral-50 border border-utility-300 rounded-primary hover:bg-neutral-100 transition-colors',
      create_btn: themes.create_btn,
   },
   banner: {
      warning:
         'flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 bg-warning-50 border border-warning-200 rounded-secondary text-13 text-warning-900',
      warning_left: 'flex items-start gap-2.5',
      warning_icon: 'text-warning-700 shrink-0 mt-0.5',
      warning_text: 'flex flex-col gap-0.5',
      warning_title: 'font-bold text-warning-950',
      warning_desc: 'text-12 text-warning-800 leading-relaxed',
      warning_link:
         'inline-flex items-center gap-1.5 px-3 py-1.5 text-12 font-semibold text-warning-950 bg-neutral-50 border border-warning-300 rounded-primary hover:bg-warning-100 transition-colors shrink-0',
   },
   controls: {
      bar: 'flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 bg-neutral-50 border border-utility-300 rounded-secondary',
      left: 'flex flex-wrap items-center gap-2 flex-1 min-w-0',
      search_input:
         'w-full sm:max-w-xs px-3 py-1.5 text-13 text-neutral-900 bg-neutral-100/70 border border-utility-300 rounded-primary focus:border-primary-500',
      filter_select:
         'px-2.5 py-1.5 text-12 font-medium text-neutral-800 bg-neutral-50 border border-utility-300 rounded-primary cursor-pointer',
      hint: 'inline-flex items-center gap-1.5 text-12 text-neutral-500 shrink-0',
   },
   empty: {
      card: 'flex flex-col items-center justify-center gap-3 p-secondary text-center bg-neutral-50 border border-utility-300 rounded-secondary',
      title: 'text-16 font-bold text-neutral-900',
      subtitle: 'text-13 text-neutral-600 max-w-md',
      link: 'inline-flex items-center gap-1.5 px-primary py-2 text-13 font-semibold text-neutral-50 bg-neutral-900 rounded-primary hover:bg-neutral-950 transition-colors',
   },
   board: {
      scroll: 'flex items-start gap-primary overflow-x-auto pb-4 min-h-[28rem]',
      column: themes.column,
      col_header: 'flex flex-col gap-1.5 p-3 border-b border-utility-200 bg-neutral-50/70 rounded-t-secondary',
      col_title_row: 'flex items-center justify-between gap-2',
      col_title_left: 'flex items-center gap-2 min-w-0',
      color_dot: 'size-2.5 rounded-full shrink-0',
      col_title: 'text-14 font-bold text-neutral-950 truncate',
      col_count: 'px-2 py-0.5 text-11 font-bold text-neutral-700 bg-neutral-200 rounded-full shrink-0',
      col_flags: 'flex flex-wrap items-center gap-1',
      col_flag: themes.col_flag,
      drop_hint_allowed: 'inline-flex items-center gap-1 text-11 font-semibold text-primary-700',
      drop_hint_blocked: 'inline-flex items-center gap-1 text-11 font-semibold text-neutral-500',
      col_body: 'flex flex-col gap-2.5 p-2.5 min-h-[18rem]',
      col_empty: 'py-8 text-center text-12 text-neutral-400 border border-dashed border-utility-300 rounded-primary',
   },
   card: {
      wrapper: themes.card,
      header_bar: 'flex items-center justify-between gap-2',
      badges_left: 'flex flex-wrap items-center gap-1 min-w-0',
      key_badge:
         'inline-flex items-center px-1.5 py-0.5 text-10 font-mono font-bold text-neutral-700 bg-neutral-100 border border-utility-300 rounded-primary shrink-0',
      priority_badge: themes.priority_badge,
      type_badge: themes.type_badge,
      card_actions: 'flex items-center gap-0.5 shrink-0',
      icon_btn:
         'inline-flex items-center justify-center size-6 rounded-primary text-neutral-500 hover:text-neutral-950 hover:bg-neutral-200/70 transition-colors cursor-pointer',
      delete_icon_btn:
         'inline-flex items-center justify-center size-6 rounded-primary text-neutral-500 hover:text-error-700 hover:bg-error-50 transition-colors cursor-pointer',
      title_btn:
         'text-left text-13 font-bold text-neutral-950 hover:text-primary-600 transition-colors cursor-pointer leading-snug',
      grip: 'text-neutral-400 shrink-0',
      note_badge:
         'inline-flex w-fit items-center gap-1 px-2 py-0.5 text-10 font-semibold text-question-800 bg-question-100 rounded-full max-w-full truncate',
      labels_row: 'flex flex-wrap items-center gap-1',
      label_pill:
         'inline-flex items-center px-1.5 py-0.5 text-10 font-medium text-neutral-700 bg-neutral-100 border border-utility-200 rounded-full max-w-[8rem] truncate',
      meta_row: 'flex flex-wrap items-center gap-1.5',
      date_chip:
         'inline-flex items-center gap-1 px-2 py-0.5 text-11 font-medium text-neutral-700 bg-neutral-100 rounded-primary',
      overdue_chip:
         'inline-flex items-center gap-1 px-2 py-0.5 text-11 font-semibold text-error-800 bg-error-100 rounded-primary',
      air_chip:
         'inline-flex items-center gap-1 px-2 py-0.5 text-11 font-semibold text-info-800 bg-info-100 rounded-primary',
      submitted_chip:
         'inline-flex items-center gap-1 px-2 py-0.5 text-11 font-semibold text-success-800 bg-success-100 rounded-primary',
      hours_chip:
         'inline-flex items-center gap-1 px-2 py-0.5 text-11 font-medium text-neutral-700 bg-neutral-100 rounded-primary',
      checklist_chip: themes.checklist_chip,
      footer: 'flex items-center justify-between gap-2 pt-2 border-t border-utility-200 text-11 text-neutral-600',
      people_group: 'flex flex-col gap-0.5 min-w-0',
      assignee: 'inline-flex items-center gap-1 font-medium text-neutral-800 truncate',
      reviewer: 'inline-flex items-center gap-1 text-10 font-medium text-neutral-500 truncate',
      counters: 'flex items-center gap-2 shrink-0',
      count_item: 'inline-flex items-center gap-1 font-semibold text-neutral-600',
   },
   transition: {
      body: 'flex flex-col gap-primary p-primary sm:p-secondary',
      flow_bar:
         'flex flex-wrap items-center gap-2 p-3 bg-neutral-100/70 border border-utility-200 rounded-primary',
      col_pill:
         'inline-flex items-center gap-1.5 px-2.5 py-1 text-12 font-bold text-neutral-900 bg-neutral-50 border border-utility-300 rounded-full',
      prompt_box:
         'p-3 text-13 font-medium text-primary-900 bg-primary-100/50 border border-primary-200 rounded-primary leading-relaxed',
      checklist: 'flex flex-wrap items-center gap-2',
      req_status: themes.req_status,
      section: 'flex flex-col gap-1.5',
      label: 'text-12 font-semibold text-neutral-800',
      textarea:
         'w-full min-h-24 p-3 text-13 text-neutral-900 bg-neutral-50 border border-utility-300 rounded-primary focus:border-primary-500 resize-y',
      date_input:
         'w-full sm:max-w-xs px-3 py-2 text-13 text-neutral-900 bg-neutral-50 border border-utility-300 rounded-primary focus:border-primary-500',
      select_input:
         'w-full sm:max-w-sm px-3 py-2 text-13 text-neutral-900 bg-neutral-50 border border-utility-300 rounded-primary focus:border-primary-500 cursor-pointer',
      loading_row: 'inline-flex items-center gap-2 py-4 text-13 text-neutral-500',
      spinner: 'animate-spin',
   },
   detail: {
      layout: 'grid grid-cols-1 lg:grid-cols-[1fr_18rem] gap-secondary p-primary sm:p-secondary',
      main_col: 'flex flex-col gap-primary min-w-0',
      side_col:
         'flex flex-col gap-3 p-3.5 bg-neutral-100/60 border border-utility-200 rounded-primary h-fit',
      top_pills: 'flex flex-wrap items-center gap-1.5',
      field: 'flex flex-col gap-0.5',
      label: 'text-11 font-semibold uppercase tracking-wide text-neutral-500',
      value: 'text-13 font-semibold text-neutral-900',
      desc_box:
         'p-3 text-13 text-neutral-800 bg-neutral-50 border border-utility-200 rounded-primary whitespace-pre-wrap leading-relaxed',
      section_header: 'flex items-center justify-between gap-2',
      checklist_box: 'flex flex-col gap-2 p-3 bg-neutral-50 border border-utility-200 rounded-primary',
      check_list: 'flex flex-col gap-1.5',
      check_row:
         'flex items-center gap-2 px-2 py-1.5 bg-neutral-100/60 border border-utility-200 rounded-primary',
      checkbox: 'size-4 accent-neutral-900 cursor-pointer shrink-0',
      check_text: themes.check_item_text,
      check_remove_btn:
         'inline-flex items-center justify-center size-6 text-neutral-400 hover:text-error-700 rounded-primary transition-colors cursor-pointer shrink-0',
      check_add_row: 'flex items-center gap-2',
      check_input:
         'flex-1 min-w-0 px-2.5 py-1.5 text-13 text-neutral-900 bg-neutral-50 border border-utility-300 rounded-primary focus:border-primary-500',
      check_add_btn:
         'inline-flex items-center gap-1 px-2.5 py-1.5 text-12 font-semibold text-neutral-50 bg-neutral-900 rounded-primary hover:bg-neutral-950 transition-colors cursor-pointer shrink-0',
      notes_section: 'flex flex-col gap-2',
      save_notes_btn:
         'inline-flex items-center gap-1 px-2.5 py-1 text-11 font-semibold text-neutral-50 bg-neutral-900 rounded-primary hover:bg-neutral-950 transition-colors cursor-pointer',
      comments_box: 'flex flex-col gap-3 p-3 bg-neutral-50 border border-utility-200 rounded-primary',
      comments_list: 'flex flex-col gap-2 max-h-72 overflow-y-auto',
      comment_empty: 'text-12 text-neutral-500 italic py-2',
      comment_item: 'flex flex-col gap-1 p-2.5 bg-neutral-100/60 border border-utility-200 rounded-primary',
      comment_head: 'flex items-center justify-between gap-2',
      comment_meta: 'flex flex-wrap items-center gap-1.5 text-11 text-neutral-500',
      comment_author: 'font-bold text-neutral-900 text-12',
      comment_transition_tag:
         'px-1.5 py-0.5 text-10 font-semibold text-primary-800 bg-primary-100 rounded-primary',
      comment_body: 'text-13 text-neutral-800 whitespace-pre-wrap leading-relaxed',
      comment_form: 'flex flex-col gap-2',
      comment_textarea:
         'w-full min-h-16 p-2.5 text-13 text-neutral-900 bg-neutral-50 border border-utility-300 rounded-primary focus:border-primary-500 resize-y',
      comment_actions: 'flex justify-end',
      comment_submit:
         'inline-flex items-center gap-1.5 px-3 py-1.5 text-12 font-semibold text-neutral-50 bg-neutral-900 rounded-primary hover:bg-neutral-950 transition-colors cursor-pointer',
      danger_btn:
         'inline-flex items-center gap-1.5 px-3 py-2 text-13 font-semibold text-error-700 bg-error-50 border border-error-200 rounded-primary hover:bg-error-100 transition-colors cursor-pointer',
   },
   form: {
      input: 'w-full text-13 text-neutral-900 bg-transparent border-0',
      select: 'w-full text-13 text-neutral-900 bg-transparent border-0 cursor-pointer',
      textarea: 'w-full min-h-20 text-13 text-neutral-900 bg-transparent border-0 resize-y',
   },
};
