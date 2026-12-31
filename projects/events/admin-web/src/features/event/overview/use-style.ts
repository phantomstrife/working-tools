import { tv } from 'tailwind-variants';

const themes = {
   event_status_pill: tv({
      base: 'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
      variants: {
         status: {
            ONGOING: 'bg-success-soft text-success',
            UPCOMING: 'bg-info-soft text-info',
            DRAFT: 'bg-warning-soft text-warning',
            COMPLETED: 'bg-muted text-muted-foreground',
            CANCELLED: 'bg-destructive-soft text-destructive',
         },
      },
      defaultVariants: {
         status: 'UPCOMING',
      },
   }),
   game_status_pill: tv({
      base: 'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium whitespace-nowrap',
      variants: {
         status: {
            LIVE: 'bg-success-soft text-success',
            READY: 'bg-info-soft text-info',
            PENDING: 'bg-warning-soft text-warning',
            FINISHED: 'bg-muted text-muted-foreground',
         },
      },
      defaultVariants: {
         status: 'READY',
      },
   }),
   tab_button: tv({
      base: '-mb-px flex shrink-0 items-center gap-2 border-b-2 px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap',
      variants: {
         active: {
            true: 'border-primary text-foreground',
            false: 'border-transparent text-muted-foreground hover:text-foreground',
         },
      },
      defaultVariants: {
         active: false,
      },
   }),
   tab_count: tv({
      base: 'num rounded-full px-1.5 py-0.5 text-[11px] font-medium transition-colors',
      variants: {
         active: {
            true: 'bg-accent text-accent-foreground',
            false: 'bg-muted text-muted-foreground',
         },
      },
      defaultVariants: {
         active: false,
      },
   }),
   stat_value: tv({
      base: 'num mt-1 text-2xl font-semibold sm:text-3xl',
      variants: {
         accent: {
            true: 'text-primary',
            false: 'text-foreground',
         },
      },
      defaultVariants: {
         accent: false,
      },
   }),
};

export const useStyle = {
   root: {
      wrapper: 'flex flex-col gap-5 min-w-0',
   },
   page_header: {
      wrapper: 'flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between',
      left: 'min-w-0',
      title_row: 'flex flex-wrap items-center gap-x-3 gap-y-1.5',
      title: 'text-xl font-semibold tracking-tight text-foreground sm:text-2xl',
      event_status: themes.event_status_pill,
      meta_row: 'mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground',
      game_line: 'inline-flex items-center gap-1.5',
      game_name: 'font-medium text-foreground',
      game_status: themes.game_status_pill,
      actions: 'flex shrink-0 flex-wrap items-center gap-2',
      primary_btn:
         'inline-flex h-9 items-center gap-1.5 rounded-md bg-primary px-3.5 text-sm font-medium text-primary-foreground shadow-2xs transition-colors hover:bg-primary-700 cursor-pointer',
      outline_btn:
         'inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-card px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted cursor-pointer',
      icon_btn:
         'inline-flex size-9 items-center justify-center rounded-md border border-border bg-card text-foreground transition-colors hover:bg-muted cursor-pointer',
      more_wrapper: 'relative',
      dropdown:
         'absolute right-0 top-full z-40 mt-1.5 w-60 overflow-hidden rounded-xl border border-border bg-popover py-1 shadow-lg',
      dropdown_label: 'px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground',
      dropdown_sep: 'my-1 h-px bg-border',
      dropdown_item:
         'flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm text-foreground transition-colors hover:bg-muted cursor-pointer',
      dropdown_danger:
         'flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm text-destructive transition-colors hover:bg-destructive-soft cursor-pointer',
   },
   stats: {
      grid: 'grid grid-cols-2 gap-3 xl:grid-cols-4',
      card: 'rounded-xl border border-border bg-card p-4 shadow-card sm:p-5',
      label: 'text-xs font-medium text-muted-foreground sm:text-sm',
      value: themes.stat_value,
      progress_track: 'mt-3 h-2 overflow-hidden rounded-full bg-muted',
      progress_fill: 'h-full min-w-1.5 rounded-full bg-primary transition-[width] duration-300',
   },
   tabs: {
      nav: 'flex gap-1 overflow-x-auto border-b border-border [&::-webkit-scrollbar]:hidden',
      button: themes.tab_button,
      count: themes.tab_count,
   },
   empty_panel: {
      card: 'rounded-xl border border-border bg-card shadow-card',
      body: 'flex flex-col items-center gap-3 px-6 py-12 text-center',
      icon: 'flex size-12 items-center justify-center rounded-full bg-accent text-accent-foreground [&_svg]:size-5',
      title: 'text-base font-semibold text-foreground',
      desc: 'mx-auto mt-1 max-w-md text-sm text-muted-foreground',
   },
};
