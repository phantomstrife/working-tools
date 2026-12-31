import { tv } from 'tailwind-variants';

const themes = {
   tab_panel: tv({
      base: 'min-w-0',
      variants: {
         active: {
            true: 'block',
            false: 'hidden',
         },
      },
      defaultVariants: {
         active: true,
      },
   }),
   role_pill: tv({
      base: 'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap shrink-0',
      variants: {
         role: {
            FIELD_STAFF: 'bg-info-soft text-info',
            GUARD: 'bg-warning-soft text-warning',
            ADMIN: 'bg-accent text-accent-foreground',
            SUPER_ADMIN: 'bg-secondary text-secondary-foreground',
            NOT_ASSIGNED: 'bg-muted text-muted-foreground',
         },
      },
      defaultVariants: {
         role: 'FIELD_STAFF',
      },
   }),
};

export const useStyle = {
   root: {
      wrapper: 'min-w-0',
      tab_panel: themes.tab_panel,
      overview_grid: 'grid items-start gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]',
      right_stack: 'flex flex-col gap-5 min-w-0',
   },
   summary_panel: {
      card: 'rounded-xl border border-border bg-card shadow-card overflow-hidden',
      header: 'flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-border px-4 py-3 sm:px-5',
      title: 'flex min-w-0 items-center gap-2 text-base font-semibold text-foreground',
      count: 'num rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground',
      view_all_btn:
         'inline-flex h-8 items-center gap-1 rounded-md px-2.5 text-xs sm:text-13 font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer',
      list: 'divide-y divide-border',
      prize_item: 'flex items-center justify-between gap-3 px-4 py-2.5 sm:px-5',
      prize_left: 'flex min-w-0 items-center gap-3',
      prize_thumb:
         'flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-muted text-muted-foreground',
      prize_name: 'truncate text-sm font-medium text-foreground',
      prize_rank: 'truncate text-xs text-muted-foreground',
      prize_qty: 'num shrink-0 text-sm font-medium text-muted-foreground',
      staff_item: 'flex items-center gap-3 px-4 py-2.5 sm:px-5',
      staff_initials:
         'flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-[11px] font-semibold text-secondary-foreground uppercase',
      staff_info: 'min-w-0 flex-1',
      staff_name: 'truncate text-sm font-medium text-foreground',
      staff_email: 'truncate text-xs text-muted-foreground',
      role_pill: themes.role_pill,
      more_footer: 'border-t border-border px-4 py-2.5 text-xs text-muted-foreground sm:px-5',
      empty: 'flex flex-col items-center gap-3 px-6 py-9 text-center',
      empty_icon:
         'flex size-11 items-center justify-center rounded-full bg-accent text-accent-foreground [&_svg]:size-5',
      empty_title: 'text-sm font-semibold text-foreground',
      empty_desc: 'mx-auto mt-1 max-w-xs text-sm text-muted-foreground',
      create_btn:
         'inline-flex h-8.5 items-center gap-1.5 rounded-md bg-primary px-3 text-xs sm:text-13 font-medium text-primary-foreground shadow-2xs transition-colors hover:bg-primary-700 cursor-pointer',
   },
};
