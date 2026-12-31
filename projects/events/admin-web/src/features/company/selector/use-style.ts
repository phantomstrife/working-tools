export const useStyle = {
   root: {
      wrapper: 'flex flex-col gap-5',
      header: 'flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between',
      title_group: 'min-w-0',
      title_row: 'flex items-center gap-2.5',
      title: 'text-xl font-semibold tracking-tight text-foreground sm:text-2xl',
      count_pill:
         'num inline-flex items-center rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground',
      subtitle: 'mt-1 text-sm text-muted-foreground',
      search_box:
         'relative flex h-9 w-full sm:w-80 items-center rounded-md border border-input bg-card px-3 focus-within:border-primary focus-within:ring-2 focus-within:ring-ring/20 transition-colors',
      search_icon: 'size-4 text-muted-foreground shrink-0 mr-2',
      search_input: 'w-full min-w-0 bg-transparent text-sm text-foreground placeholder:text-muted-foreground',
   },
   grid: {
      wrapper: 'grid gap-3.5 sm:grid-cols-2 xl:grid-cols-3',
      card: 'group flex flex-col justify-between gap-4 rounded-xl border border-border bg-card p-4 shadow-card transition-all hover:border-primary/40 hover:shadow-md text-left cursor-pointer',
      top: 'flex items-start justify-between gap-3',
      brand: 'flex min-w-0 items-center gap-3',
      logo_box:
         'flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-accent text-accent-foreground',
      logo_img: 'size-full object-cover',
      name: 'truncate text-base font-semibold text-foreground group-hover:text-primary transition-colors',
      meta: 'mt-0.5 truncate text-xs text-muted-foreground',
      footer: 'flex items-center justify-between border-t border-border pt-3 text-xs font-medium text-muted-foreground',
      cta: 'inline-flex items-center gap-1 text-primary font-medium',
   },
   empty: {
      card: 'flex flex-col items-center gap-2 rounded-xl border border-border bg-card px-6 py-12 text-center shadow-card',
      icon: 'flex size-11 items-center justify-center rounded-full bg-accent text-accent-foreground',
      title: 'text-sm font-semibold text-foreground',
      desc: 'text-sm text-muted-foreground',
   },
};
