import { tv } from 'tailwind-variants';

const themes = {
   field_value: tv({
      base: 'mt-0.5 flex items-center gap-2 text-sm break-words',
      variants: {
         isEmpty: {
            true: 'text-muted-foreground/70 italic font-normal',
            false: 'text-foreground font-medium',
         },
      },
      defaultVariants: {
         isEmpty: false,
      },
   }),
};

export const useStyle = {
   root: {
      wrapper: 'rounded-xl border border-border bg-card shadow-card overflow-hidden',
   },
   header: {
      wrapper: 'grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 border-b border-border px-4 py-4 sm:px-5',
      left: 'flex min-w-0 items-center gap-3',
      logo_box:
         'flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-accent text-accent-foreground border border-border',
      logo_img: 'size-full object-cover',
      logo_icon: 'size-5',
      title_group: 'min-w-0 flex flex-col gap-1',
      name: 'truncate text-lg font-semibold text-foreground',
   },
   completeness: {
      banner:
         'm-4 flex flex-col gap-3 rounded-lg bg-warning-soft p-4 sm:m-5 sm:flex-row sm:items-center sm:justify-between',
      left: 'flex min-w-0 gap-3',
      icon: 'mt-0.5 size-5 shrink-0 text-warning',
      title: 'text-sm font-semibold text-foreground',
      desc: 'mt-0.5 text-sm text-foreground/80',
   },
   fields: {
      grid: 'grid gap-x-8 gap-y-4 px-4 py-4 sm:grid-cols-2 sm:px-5',
      item: tv({
         base: 'min-w-0',
         variants: {
            spanFull: {
               true: 'sm:col-span-2',
               false: '',
            },
         },
         defaultVariants: {
            spanFull: false,
         },
      }),
      label: 'text-xs text-muted-foreground',
      value: themes.field_value,
   },
};
