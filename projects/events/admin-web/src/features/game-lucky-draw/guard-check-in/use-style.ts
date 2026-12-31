import { tv } from 'tailwind-variants';

import { modalFormStyle } from '@admin-web/components/modal/form-style';

const themes = {
   mode_tab: tv({
      base: 'flex-1 flex items-center justify-center gap-2 h-8 px-3 text-xs sm:text-13 font-medium rounded-md transition-colors cursor-pointer',
      variants: {
         active: {
            true: 'bg-card text-foreground shadow-2xs font-semibold',
            false: 'text-muted-foreground hover:text-foreground',
         },
      },
      defaultVariants: {
         active: false,
      },
   }),
   qr_check_in_mode_badge: tv({
      base: 'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-11 sm:text-xs font-medium whitespace-nowrap shrink-0',
      variants: {
         mode: {
            AUTO_CONFIRM: 'bg-success-soft text-success border border-success/20',
            MANUAL_CONFIRM: 'bg-info-soft text-info border border-info/20',
         },
      },
      defaultVariants: {
         mode: 'MANUAL_CONFIRM',
      },
   }),
   submit_button: tv({
      base: 'w-full sm:w-auto inline-flex h-9 items-center justify-center gap-2 px-4 text-sm font-medium rounded-md transition-colors cursor-pointer shrink-0 shadow-2xs',
      variants: {
         disabled: {
            true: 'bg-muted text-muted-foreground cursor-not-allowed pointer-events-none',
            false: 'bg-primary text-primary-foreground hover:bg-primary-700',
         },
      },
      defaultVariants: {
         disabled: false,
      },
   }),
   camera_viewport: tv({
      base: 'relative flex items-center justify-center w-full aspect-4/3 bg-neutral-950 rounded-xl overflow-hidden border-2 transition-colors',
      variants: {
         status: {
            IDLE: 'border-border',
            VERIFYING: 'border-primary',
            PREVIEW: 'border-info-500',
            SUCCESS: 'border-success-500',
            ALREADY: 'border-warning-500',
            ERROR: 'border-destructive',
         },
      },
      defaultVariants: {
         status: 'IDLE',
      },
   }),
   camera_overlay: tv({
      base: 'pointer-events-none absolute inset-6 sm:inset-8 rounded-xl border-2 transition-all',
      variants: {
         status: {
            IDLE: 'border-dashed border-success-400/80',
            VERIFYING: 'border-solid border-info-400 animate-pulse',
            PREVIEW: 'border-solid border-info-500',
            SUCCESS: 'border-solid border-success-500',
            ALREADY: 'border-solid border-warning-500',
            ERROR: 'border-solid border-error-500',
         },
      },
      defaultVariants: {
         status: 'IDLE',
      },
   }),
   camera_hud: tv({
      base: 'pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-medium shadow-lg backdrop-blur-xs border',
      variants: {
         status: {
            IDLE: 'bg-neutral-900/85 border-neutral-700 text-neutral-200',
            VERIFYING: 'bg-primary-900/90 border-primary-400 text-neutral-50',
            PREVIEW: 'bg-info-900/95 border-info-400 text-neutral-50',
            SUCCESS: 'bg-success-900/95 border-success-400 text-neutral-50',
            ALREADY: 'bg-warning-900/95 border-warning-400 text-neutral-50',
            ERROR: 'bg-error-900/95 border-error-400 text-neutral-50',
         },
      },
      defaultVariants: {
         status: 'IDLE',
      },
   }),
   camera_button: tv({
      base: 'flex items-center justify-center w-full gap-2 h-9 px-4 text-sm font-medium rounded-md border transition-colors cursor-pointer',
      variants: {
         active: {
            true: 'bg-destructive-soft text-destructive border-destructive/20 hover:opacity-90',
            false: 'bg-primary text-primary-foreground border-primary hover:bg-primary-700',
         },
      },
      defaultVariants: {
         active: false,
      },
   }),
   feedback_banner: tv({
      base: 'flex flex-col gap-2 sm:gap-3 p-2.5 sm:p-4 rounded-xl border',
      variants: {
         kind: {
            PREVIEW: 'bg-info-soft/60 border-info/25 text-foreground',
            SUCCESS: 'bg-success-soft/60 border-success/25 text-foreground',
            ALREADY: 'bg-warning-soft/70 border-warning/25 text-foreground',
            ERROR: 'bg-destructive-soft/70 border-destructive/25 text-foreground',
         },
      },
   }),
   feedback_badge: tv({
      base: 'inline-flex items-center gap-1 px-2 sm:px-2.5 py-0.5 text-11 sm:text-xs font-semibold rounded-full',
      variants: {
         kind: {
            PREVIEW: 'bg-info text-neutral-50',
            SUCCESS: 'bg-primary text-primary-foreground',
            ALREADY: 'bg-warning-500 text-neutral-950',
            ERROR: 'bg-destructive text-destructive-foreground',
         },
      },
   }),
   inline_action_btn: tv({
      base: 'inline-flex h-9 items-center justify-center gap-1.5 px-3.5 text-13 sm:text-sm font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap',
      variants: {
         tone: {
            primary: 'bg-primary text-primary-foreground hover:bg-primary-700 shadow-2xs',
            secondary: 'bg-card text-foreground border border-border hover:bg-muted',
         },
         fullMobile: {
            true: 'flex-1 sm:flex-initial',
            false: 'shrink-0',
         },
         disabled: {
            true: 'opacity-50 pointer-events-none cursor-not-allowed',
            false: '',
         },
      },
      defaultVariants: {
         tone: 'primary',
         fullMobile: false,
         disabled: false,
      },
   }),
   status_badge: tv({
      base: 'inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-medium rounded-full whitespace-nowrap shrink-0',
      variants: {
         checkedIn: {
            true: 'bg-success-soft text-success',
            false: 'bg-warning-soft text-warning',
         },
      },
      defaultVariants: {
         checkedIn: false,
      },
   }),
   manual_rep_box: tv({
      base: 'sm:col-span-2 flex flex-col gap-0.5 px-3 py-2 rounded-lg border min-w-0',
      variants: {
         hasValue: {
            true: 'bg-info-soft/50 border-info/20',
            false: 'bg-muted/50 border-border',
         },
      },
      defaultVariants: {
         hasValue: false,
      },
   }),
   check_in_action: tv({
      base: 'inline-flex h-8.5 items-center gap-1.5 px-3 text-xs sm:text-13 font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap',
      variants: {
         checkedIn: {
            true: 'bg-success-soft text-success',
            false: 'bg-primary text-primary-foreground hover:bg-primary-700 shadow-2xs',
         },
         disabled: {
            true: 'opacity-60 pointer-events-none cursor-not-allowed',
         },
      },
      defaultVariants: {
         checkedIn: false,
         disabled: false,
      },
   }),
   root_grid: tv({
      base: 'grid grid-cols-1 gap-5 items-start',
      variants: {
         singleColumn: {
            true: '',
            false: 'xl:grid-cols-12',
         },
      },
      defaultVariants: {
         singleColumn: false,
      },
   }),
   root_col_qr: tv({
      base: 'flex flex-col gap-5 min-w-0',
      variants: {
         singleColumn: {
            true: '',
            false: 'xl:col-span-5',
         },
      },
      defaultVariants: {
         singleColumn: false,
      },
   }),
   root_col_feedback: tv({
      base: 'flex flex-col gap-5 min-w-0 scroll-mt-16',
      variants: {
         singleColumn: {
            true: '',
            false: 'xl:col-span-7',
         },
      },
      defaultVariants: {
         singleColumn: false,
      },
   }),
   refresh_icon: tv({
      base: 'size-4 shrink-0',
      variants: {
         loading: {
            true: 'animate-spin',
         },
      },
      defaultVariants: {
         loading: false,
      },
   }),
};

export const useStyle = {
   root: {
      wrapper: 'flex flex-col gap-5 min-w-0',
      grid: themes.root_grid,
      left_col: themes.root_col_qr,
      right_col: themes.root_col_feedback,
   },
   stats: {
      section: 'flex flex-col gap-3 min-w-0',
      toolbar: 'flex items-center justify-end',
      wrapper: 'grid grid-cols-2 lg:grid-cols-4 gap-3',
      card: 'flex flex-col justify-between gap-2 p-4 sm:p-5 bg-card border border-border rounded-xl shadow-card',
      header: 'flex items-center justify-between gap-1 text-xs sm:text-sm font-medium text-muted-foreground',
      value_row: 'flex flex-wrap items-baseline justify-between gap-1.5',
      value: 'num text-2xl sm:text-3xl font-semibold text-foreground leading-none',
      value_success: 'num text-2xl sm:text-3xl font-semibold text-primary leading-none',
      progress_track: 'w-full h-2 bg-muted rounded-full overflow-hidden',
      progress_fill: 'h-full bg-primary rounded-full transition-all duration-300',
      refresh_btn:
         'inline-flex h-8 items-center gap-1.5 px-2.5 text-xs font-medium text-foreground bg-card hover:bg-muted border border-border rounded-md transition-colors cursor-pointer',
      refresh_icon: themes.refresh_icon,
   },
   card: {
      wrapper: 'flex flex-col gap-4 p-4 sm:p-5 bg-card border border-border rounded-xl shadow-card',
      header: 'flex flex-col gap-1',
      title_row: 'flex flex-wrap items-center justify-between gap-2',
      title: 'flex items-center gap-2 text-base font-semibold text-foreground',
      subtitle: 'text-sm text-muted-foreground',
   },
   qr: {
      mode_badge: themes.qr_check_in_mode_badge,
      tabs: 'flex items-center gap-1 p-1 bg-muted border border-border rounded-lg',
      tab: themes.mode_tab,
      form: 'flex flex-col gap-3',
      label: 'text-xs font-medium text-foreground',
      input_row: 'flex flex-col sm:flex-row items-stretch sm:items-center gap-2',
      input_wrapper:
         'flex-1 flex items-center gap-2.5 h-9 px-3 bg-background border border-input rounded-md focus-within:border-primary focus-within:bg-card focus-within:ring-2 focus-within:ring-ring/20 transition-colors min-w-0',
      input: 'num w-full min-w-0 text-base sm:text-sm text-foreground bg-transparent placeholder:text-muted-foreground',
      hint: 'text-xs text-muted-foreground',
      submit: themes.submit_button,
      reset_button:
         'inline-flex h-7 sm:h-8 items-center justify-center gap-1.5 px-2.5 sm:px-3 text-xs font-medium text-foreground bg-card hover:bg-muted border border-border rounded-md transition-colors cursor-pointer shrink-0',
      camera: {
         wrapper: 'flex flex-col gap-3 scroll-mt-16',
         viewport: themes.camera_viewport,
         video: 'w-full h-full object-cover',
         hidden_canvas: 'hidden',
         overlay: themes.camera_overlay,
         hud: themes.camera_hud,
         hud_left: 'flex items-center gap-2 min-w-0',
         hud_icon: 'size-4 shrink-0',
         hud_text: 'truncate',
         hud_ticket: 'num px-2 py-0.5 text-xs font-semibold bg-neutral-950/60 text-neutral-50 rounded-md shrink-0',
         placeholder:
            'absolute flex flex-col items-center justify-center gap-2 p-6 text-center text-neutral-400',
         controls: 'flex flex-wrap items-center justify-between gap-2',
         controls_actions: 'flex flex-wrap items-center gap-2',
         button: themes.camera_button,
         error: 'p-3 text-sm font-medium text-destructive bg-destructive-soft rounded-lg',
      },
   },
   feedback: {
      card_wrapper: 'flex flex-col gap-2.5 sm:gap-4 p-3 sm:p-5 bg-card border border-border rounded-xl shadow-card',
      card_title: 'flex items-center gap-2 text-sm sm:text-base font-semibold text-foreground',
      verifying_banner:
         'flex items-center gap-3 p-3 sm:p-4 rounded-xl border border-primary/30 bg-accent/60 text-foreground',
      verifying_icon_box:
         'flex items-center justify-center size-9 sm:size-10 rounded-lg bg-primary text-primary-foreground shrink-0',
      verifying_content: 'flex flex-col gap-0.5 min-w-0',
      verifying_title: 'text-xs font-semibold uppercase tracking-wider text-accent-foreground',
      verifying_description: 'text-xs text-muted-foreground',
      banner: themes.feedback_banner,
      badge: themes.feedback_badge,
      top_row: 'flex flex-wrap items-center justify-between gap-1.5',
      name: 'flex flex-wrap items-center gap-x-2 gap-y-1 text-base sm:text-xl font-semibold text-foreground leading-snug break-words',
      meta_grid: 'grid grid-cols-2 gap-x-2.5 gap-y-1.5 sm:gap-2.5 pt-2 sm:pt-2.5 border-t border-border text-12 sm:text-13',
      meta_item: 'flex flex-col min-w-0',
      meta_label: 'text-11 sm:text-xs text-muted-foreground leading-tight',
      meta_value: 'font-medium text-foreground truncate leading-snug',
      ticket_code:
         'num inline-flex px-2 sm:px-2.5 py-0.5 text-11 sm:text-xs font-semibold bg-primary text-primary-foreground rounded-md w-fit shrink-0',
      inline_rep_box: 'flex flex-col gap-1.5 sm:gap-2 pt-2 sm:pt-2.5 border-t border-border',
      inline_rep_heading: 'text-11 sm:text-xs font-medium text-muted-foreground leading-tight',
      inline_rep_grid:
         'grid grid-cols-[7.25rem_minmax(0,1fr)] sm:grid-cols-[8.5rem_minmax(0,1fr)_minmax(0,1fr)] gap-1.5 sm:gap-2',
      inline_rep_field: 'flex min-w-0',
      inline_rep_field_phone: 'col-span-2 sm:col-span-1 flex min-w-0',
      inline_rep_input_wrapper:
         'flex-1 flex items-center gap-1.5 sm:gap-2 h-9 px-2.5 sm:px-3 bg-card border border-input rounded-md focus-within:border-primary focus-within:ring-2 focus-within:ring-ring/20 transition-colors min-w-0',
      inline_rep_icon: 'size-3.5 text-muted-foreground shrink-0',
      inline_rep_input:
         'w-full min-w-0 text-base sm:text-sm text-foreground bg-transparent placeholder:text-muted-foreground',
      inline_rep_select: 'w-full min-w-0 text-base sm:text-sm text-foreground bg-transparent cursor-pointer truncate',
      inline_actions: 'flex flex-wrap items-center gap-2 pt-0.5 sm:pt-1',
      inline_action_btn: themes.inline_action_btn,
      empty: 'flex flex-col items-center justify-center gap-2 py-6 sm:py-8 text-center text-sm text-muted-foreground bg-muted/40 border border-dashed border-border rounded-xl',
      recent: {
         wrapper: 'flex flex-col gap-2 pt-3 border-t border-border',
         title: 'text-xs font-semibold uppercase tracking-wider text-muted-foreground',
         list: 'flex flex-col divide-y divide-border border border-border rounded-lg bg-card',
         item: 'flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-sm',
         left: 'flex items-center gap-2.5 min-w-0 flex-1',
         name: 'font-medium text-foreground truncate min-w-0',
         ticket: 'num px-2 py-0.5 text-xs font-medium bg-muted border border-border rounded-md shrink-0',
         time: 'num text-xs text-muted-foreground shrink-0',
      },
   },
   manual: {
      search_bar:
         'flex items-center gap-2.5 h-10 px-3 bg-background border border-input rounded-md focus-within:border-primary focus-within:bg-card focus-within:ring-2 focus-within:ring-ring/20 transition-colors',
      search_input: 'w-full min-w-0 text-base sm:text-sm text-foreground bg-transparent placeholder:text-muted-foreground',
      clear_btn: 'text-muted-foreground hover:text-foreground cursor-pointer shrink-0',
      empty_box:
         'flex flex-col items-center justify-center gap-2 py-12 px-6 text-center text-sm text-muted-foreground bg-muted/40 border border-dashed border-border rounded-xl',
      results_scroll: 'overflow-y-auto overflow-x-hidden max-h-[480px] lg:max-h-[560px] flex flex-col gap-3 pr-1',
      card: 'flex flex-col gap-3 p-4 rounded-xl border border-border bg-card transition-colors hover:border-primary/35 min-w-0',
      card_header: 'flex flex-wrap items-start justify-between gap-2 min-w-0',
      card_title_group: 'flex flex-wrap items-center gap-2 min-w-0 flex-1',
      attendant_name: 'text-base font-semibold text-foreground break-words min-w-0',
      ticket_badge:
         'num inline-flex px-2 py-0.5 text-xs font-medium text-foreground bg-muted border border-border rounded-md whitespace-nowrap shrink-0',
      status_badge: themes.status_badge,
      info_grid: 'grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 min-w-0',
      info_item: 'flex flex-col gap-0.5 min-w-0',
      info_label: 'text-xs text-muted-foreground',
      info_value: 'text-sm font-medium text-foreground break-words min-w-0',
      info_email: 'text-xs text-muted-foreground break-all min-w-0',
      info_sub: 'text-xs text-muted-foreground break-words min-w-0',
      rep_box: themes.manual_rep_box,
      rep_label: 'text-xs font-medium text-info',
      rep_label_empty: 'text-xs text-muted-foreground',
      rep_row: 'flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0',
      representative_text: 'text-sm font-medium text-foreground break-words min-w-0',
      representative_phone: 'num text-xs font-medium text-muted-foreground break-all',
      representative_empty: 'text-sm text-muted-foreground/70',
      checked_in_meta:
         'sm:col-span-2 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs font-medium text-success min-w-0',
      card_footer: 'flex flex-wrap items-center justify-end gap-2 pt-2.5 border-t border-border',
      edit_btn:
         'inline-flex h-8.5 items-center gap-1.5 px-3 text-xs sm:text-13 font-medium text-foreground bg-card hover:bg-muted border border-border rounded-md transition-colors cursor-pointer whitespace-nowrap',
      action_btn: themes.check_in_action,
   },
   edit_modal: {
      form: modalFormStyle.form,
      body: 'flex flex-col gap-4 p-5',
      summary: 'flex flex-col gap-1 p-3.5 bg-muted/60 border border-border rounded-lg',
      summary_top: 'flex flex-wrap items-center justify-between gap-2',
      summary_name: 'text-sm font-semibold text-foreground',
      summary_ticket: 'num inline-flex px-2 py-0.5 text-xs font-medium bg-card border border-border rounded-md shrink-0',
      summary_company: 'text-xs text-muted-foreground',
      footer: modalFormStyle.footer,
   },
};
