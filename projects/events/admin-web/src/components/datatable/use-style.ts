import { tv } from 'tailwind-variants';

const themes = {
   button: tv({
      base: 'inline-flex h-8.5 items-center gap-1.5 rounded-md px-3 text-xs sm:text-13 font-medium transition-colors cursor-pointer whitespace-nowrap',
      variants: {
         variant: {
            primary: 'bg-primary text-primary-foreground shadow-2xs hover:bg-primary-700',
            secondary: 'border border-border bg-card text-foreground hover:bg-muted',
         },
         disabled: {
            true: 'opacity-50 pointer-events-none cursor-not-allowed',
            false: '',
         },
      },
      defaultVariants: {
         variant: 'secondary',
         disabled: false,
      },
   }),
   table_th: tv({
      base: 'h-10 px-4 text-xs font-medium text-muted-foreground align-middle',
      variants: {
         align: {
            left: 'text-left',
            center: 'text-center',
            right: 'text-right',
         },
      },
      defaultVariants: {
         align: 'left',
      },
   }),
   table_tr: tv({
      base: 'border-b border-border last:border-b-0 transition-colors hover:bg-muted/50',
      variants: {
         selected: {
            true: 'bg-accent/50 hover:bg-accent/70',
            false: '',
         },
      },
      defaultVariants: {
         selected: false,
      },
   }),
   table_td: tv({
      base: 'align-middle px-4 py-2.5 h-12',
      variants: {
         align: {
            left: 'text-left',
            center: 'text-center',
            right: 'text-right',
         },
         emphasis: {
            true: 'text-foreground text-sm font-medium',
            false: 'text-foreground/85 text-13',
         },
      },
      defaultVariants: {
         align: 'left',
         emphasis: false,
      },
   }),
   checkbox: tv({
      base: 'size-4 rounded-sm border-input accent-primary cursor-pointer',
      variants: {
         disabled: {
            true: 'opacity-40 cursor-not-allowed pointer-events-none',
            false: '',
         },
      },
      defaultVariants: {
         disabled: false,
      },
   }),
   page_button: tv({
      base: 'inline-flex size-8 items-center justify-center rounded-md border border-border bg-card transition-colors',
      variants: {
         disabled: {
            true: 'text-muted-foreground/40 cursor-not-allowed pointer-events-none',
            false: 'text-foreground hover:bg-muted cursor-pointer',
         },
      },
      defaultVariants: {
         disabled: false,
      },
   }),
   column_btn: tv({
      base: 'inline-flex h-9 items-center gap-1.5 rounded-md border px-3 text-13 font-medium transition-colors cursor-pointer whitespace-nowrap',
      variants: {
         hasHidden: {
            true: 'border-primary/40 bg-accent/60 text-accent-foreground hover:bg-accent',
            false: 'border-border bg-card text-foreground hover:bg-muted',
         },
      },
      defaultVariants: {
         hasHidden: false,
      },
   }),
};

export const useStyle = {
   root: {
      wrapper: tv({
         base: 'flex flex-col rounded-xl border border-border bg-card shadow-card',
      }),
   },
   header: {
      wrapper:
         'flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-5',
      title: {
         wrapper: 'flex flex-wrap items-center gap-2',
         text: 'text-base font-semibold text-foreground',
         badge: 'num inline-flex items-center rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground',
         selected_badge:
            'num inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-0.5 text-xs font-medium text-accent-foreground',
         clear_button: 'inline-flex items-center text-accent-foreground/80 hover:text-accent-foreground cursor-pointer',
         clear_icon: 'size-3.5',
      },
      tools: {
         wrapper: 'flex flex-wrap items-center gap-1.5 sm:gap-2',
         button: themes.button,
         icon: 'size-3.5 shrink-0',
         label: 'text-13',
      },
   },
   toolbar: {
      wrapper:
         'flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 border-b border-border px-4 py-3 sm:px-5',
      search: {
         wrapper: 'relative flex-1 min-w-52',
         icon: 'pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground',
         input: 'h-9 w-full rounded-md border border-input bg-background pl-9 pr-3 text-base sm:text-sm text-foreground placeholder:text-muted-foreground transition-colors focus:border-primary focus:bg-card focus:ring-2 focus:ring-ring/20',
      },
      filter: {
         wrapper: 'flex flex-wrap items-center gap-2 w-full sm:w-auto',
         select:
            'h-9 w-full sm:w-auto rounded-md border border-input bg-card px-3 text-base sm:text-13 font-medium text-foreground transition-colors hover:bg-muted/40 focus:border-primary cursor-pointer',
      },
      columns: {
         wrapper: 'relative shrink-0',
         trigger: themes.column_btn,
         count_pill: 'num rounded-full bg-muted px-1.5 py-0.5 text-[11px] font-semibold text-muted-foreground',
         popover:
            'absolute right-0 top-full z-30 mt-1.5 w-76 overflow-hidden rounded-xl border border-border bg-popover shadow-lg',
         popover_header:
            'flex items-center justify-between gap-2 border-b border-border bg-muted/40 px-3.5 py-2.5',
         popover_title: 'text-xs font-semibold text-foreground',
         reset_btn:
            'text-xs font-medium text-primary hover:underline disabled:opacity-40 disabled:pointer-events-none cursor-pointer',
         list: 'max-h-80 overflow-y-auto p-1.5 flex flex-col gap-0.5',
         row: 'flex items-center justify-between gap-1 rounded-md px-2 py-1 transition-colors hover:bg-muted/70',
         toggle_btn:
            'flex min-w-0 flex-1 items-center justify-between gap-2 py-0.5 text-left text-13 text-foreground cursor-pointer disabled:opacity-75 disabled:cursor-default',
         item_left: 'flex min-w-0 items-center gap-2.5',
         check_box: tv({
            base: 'flex size-4 shrink-0 items-center justify-center rounded-[4px] border transition-colors',
            variants: {
               checked: {
                  true: 'border-primary bg-primary text-primary-foreground',
                  false: 'border-input bg-card text-transparent',
               },
            },
         }),
         pinned_tag: 'shrink-0 rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground',
         order_group: 'flex shrink-0 items-center gap-0.5 pl-1 border-l border-border/60',
         order_btn:
            'inline-flex size-6 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-card hover:text-foreground disabled:opacity-25 disabled:pointer-events-none cursor-pointer',
      },
   },
   table: {
      scroll_wrapper: tv({
         base: 'relative w-full overflow-x-auto',
         variants: {
            compact: {
               true: 'min-h-52',
               false: 'min-h-72',
            },
         },
         defaultVariants: {
            compact: false,
         },
      }),
      wrapper: 'w-full text-left border-collapse whitespace-nowrap text-sm',
      head: {
         wrapper: 'border-b border-border bg-muted/35',
         th: themes.table_th,
         checkbox_th: 'w-11 pl-4 pr-2 h-10 align-middle',
      },
      body: {
         wrapper: '',
         tr: themes.table_tr,
         td: themes.table_td,
         checkbox_td: 'w-11 pl-4 pr-2 h-12 align-middle',
      },
      checkbox: themes.checkbox,
      checkbox_skeleton: 'size-4 bg-muted rounded-[4px] animate-pulse',
      skeleton: 'w-3/4 h-3.5 bg-muted rounded-md animate-pulse',
      empty_state: tv({
         base: 'text-center align-middle text-muted-foreground',
         variants: {
            compact: {
               true: 'py-12 text-sm',
               false: 'py-16 text-sm',
            },
         },
         defaultVariants: {
            compact: false,
         },
      }),
   },
   pagination: {
      wrapper:
         'flex flex-col sm:flex-row items-center justify-between gap-2.5 border-t border-border px-4 py-2.5 sm:px-5 text-sm text-muted-foreground rounded-b-xl',
      summary: 'num text-13 text-muted-foreground text-center sm:text-left',
      control: {
         wrapper: 'flex flex-wrap items-center justify-center gap-2',
         limit_select:
            'h-8 rounded-md border border-border bg-card px-2.5 text-xs font-medium text-foreground cursor-pointer hover:bg-muted/50',
         nav_wrapper: 'flex items-center gap-1',
         page_button: themes.page_button,
         page_indicator: 'num px-2 text-xs font-medium text-foreground',
         icon: 'size-4',
      },
   },
};
