import { tv } from 'tailwind-variants';

const themes = {
   root_wrapper: tv({
      base: 'flex flex-col rounded-xl border border-border bg-card shadow-card overflow-hidden min-w-0',
   }),
   live_dot: tv({
      base: 'mr-1 shrink-0',
      variants: {
         connected: {
            true: 'live-dot',
            false: 'size-2 rounded-full bg-warning animate-pulse',
         },
      },
      defaultVariants: {
         connected: false,
      },
   }),
   live_pill: tv({
      base: 'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap shrink-0',
      variants: {
         connected: {
            true: 'bg-success-soft text-success',
            false: 'bg-warning-soft text-warning',
         },
      },
      defaultVariants: {
         connected: false,
      },
   }),
   sound_btn: tv({
      base: 'inline-flex h-8 items-center gap-1.5 rounded-md border px-3 text-xs sm:text-13 font-medium transition-colors cursor-pointer shrink-0',
      variants: {
         active: {
            true: 'border-primary/40 bg-accent text-accent-foreground hover:bg-accent/80',
            false: 'border-border bg-card text-foreground hover:bg-muted',
         },
      },
      defaultVariants: {
         active: false,
      },
   }),
   qr_mode_option: tv({
      base: 'inline-flex h-6.5 items-center gap-1 rounded-sm px-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap',
      variants: {
         active: {
            true: 'bg-primary text-primary-foreground shadow-2xs',
            false: 'text-muted-foreground hover:text-foreground',
         },
         disabled: {
            true: 'opacity-60 pointer-events-none cursor-not-allowed',
            false: '',
         },
      },
      defaultVariants: {
         active: false,
         disabled: false,
      },
   }),
   filter_chip: tv({
      base: 'inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs sm:text-13 font-medium transition-colors cursor-pointer whitespace-nowrap focus-visible:ring-2 focus-visible:ring-ring',
      variants: {
         active: {
            true: 'border-primary bg-primary text-primary-foreground',
            false: 'border-border bg-card text-muted-foreground hover:bg-accent hover:text-accent-foreground',
         },
      },
      defaultVariants: {
         active: false,
      },
   }),
   row_card: tv({
      base: 'absolute inset-x-0 grid grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[5.5rem_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 border-b border-border px-4 py-2.5 sm:px-5 transition-colors overflow-hidden',
      variants: {
         fresh: {
            true: 'bg-success-soft/55',
            false: 'bg-card hover:bg-muted/35',
         },
      },
      defaultVariants: {
         fresh: false,
      },
   }),
   method_badge: tv({
      base: 'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap shrink-0',
      variants: {
         method: {
            QR_SCAN: 'bg-success-soft text-success',
            MANUAL_SEARCH: 'bg-muted text-muted-foreground',
         },
      },
      defaultVariants: {
         method: 'QR_SCAN',
      },
   }),
   load_more_btn: tv({
      base: 'inline-flex h-8 items-center justify-center gap-1.5 rounded-md border border-border bg-card px-3 text-xs font-medium text-foreground hover:bg-muted transition-colors cursor-pointer',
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
      wrapper: 'flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-border px-4 py-3 sm:px-5',
      title_group: 'flex min-w-0 items-center gap-2',
      title: 'text-base font-semibold text-foreground',
      live_pill: themes.live_pill,
      live_dot: themes.live_dot,
      actions: 'flex flex-wrap items-center gap-2 shrink-0',
      qr_mode_box:
         'inline-flex h-8 items-center gap-1 rounded-md border border-border bg-muted/60 px-1.5',
      qr_mode_label: 'hidden sm:inline-flex items-center gap-1 pl-1 pr-0.5 text-xs font-medium text-muted-foreground',
      qr_mode_option: themes.qr_mode_option,
      sound_btn: themes.sound_btn,
   },
   stats: {
      wrapper: 'grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3 px-4 sm:px-5 py-3 bg-card border-b border-border',
      item: 'flex flex-col gap-1 px-3 py-2.5 bg-muted/50 border border-border rounded-lg min-w-0',
      label: 'text-xs font-medium text-muted-foreground truncate',
      value: 'num text-xl font-semibold text-foreground leading-none',
      value_success: 'num text-xl font-semibold text-primary leading-none',
      rate_row: 'flex items-center justify-between gap-2',
      progress_track: 'w-full h-1.5 bg-muted rounded-full overflow-hidden mt-1',
      progress_fill: 'h-full bg-primary transition-all duration-300',
   },
   controls: {
      wrapper: 'flex flex-col gap-3 border-b border-border px-4 py-3 sm:px-5',
      search_box:
         'relative flex items-center h-9 rounded-md border border-input bg-card px-3 focus-within:border-primary focus-within:ring-2 focus-within:ring-ring/20 transition-colors min-w-0',
      search_icon: 'size-4 text-muted-foreground shrink-0 mr-2',
      search_input: 'w-full min-w-0 text-base sm:text-sm text-foreground bg-transparent placeholder:text-muted-foreground',
      clear_btn: 'text-muted-foreground hover:text-foreground cursor-pointer shrink-0 ml-1',
      chips_row: 'flex flex-wrap items-center gap-1.5',
      filter_chip: themes.filter_chip,
      filter_summary: 'flex items-center justify-between gap-2 text-xs text-muted-foreground',
      reset_filters_btn: 'text-xs font-medium text-primary hover:underline cursor-pointer',
   },
   feed: {
      outer: 'relative flex flex-col bg-card',
      unread_pill: [
         'absolute top-3 left-1/2 -translate-x-1/2 z-10 inline-flex items-center gap-1.5 px-3.5 py-1.5',
         'text-xs font-semibold text-primary-foreground bg-primary hover:bg-primary-700 rounded-full shadow-md cursor-pointer transition-colors',
      ].join(' '),
      viewport: 'overflow-y-auto h-135',
      runway: 'relative w-full',
      empty_state:
         'flex flex-col items-center justify-center gap-3 px-6 py-12 text-center text-sm text-muted-foreground',
      empty_icon_circle:
         'flex size-11 items-center justify-center rounded-full bg-accent text-accent-foreground [&_svg]:size-5',
      empty_title: 'text-sm font-semibold text-foreground',
      empty_desc: 'mx-auto mt-0.5 max-w-sm text-sm text-muted-foreground',
      loading_spinner: 'size-5 text-primary animate-spin',
      row_card: themes.row_card,
      col_time: 'col-span-2 flex items-baseline gap-2 sm:col-span-1 sm:block',
      time_exact: 'num text-sm font-semibold text-foreground',
      time_relative: 'text-xs text-muted-foreground truncate',
      col_main: 'min-w-0',
      name_row: 'flex items-center gap-1.5 min-w-0',
      row_name: 'truncate text-sm font-semibold text-foreground',
      fresh_badge:
         'inline-flex items-center rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-semibold uppercase text-primary-foreground shrink-0',
      org_text: 'truncate text-xs sm:text-sm text-muted-foreground',
      pills_row: 'mt-1.5 flex flex-wrap gap-1',
      rep_pill:
         'inline-flex items-center gap-1 rounded-full bg-warning-soft px-2 py-0.5 text-xs font-medium text-warning truncate max-w-60',
      accommodation_pill:
         'inline-flex items-center gap-1 rounded-full bg-info-soft px-2 py-0.5 text-xs font-medium text-info shrink-0',
      sale_pill:
         'inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground truncate max-w-48',
      col_right: 'flex shrink-0 flex-col items-end gap-1',
      ticket_text: 'num text-sm font-medium text-foreground',
      method_badge: themes.method_badge,
      footer:
         'flex flex-wrap items-center justify-between gap-2.5 border-t border-border px-4 py-2.5 sm:px-5 text-sm text-muted-foreground',
      footer_meta: 'text-sm text-muted-foreground',
      load_more_btn: themes.load_more_btn,
   },
};
