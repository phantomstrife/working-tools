import { tv } from 'tailwind-variants';

const themes = {
   swatch: tv({
      base: 'size-6 rounded-full border-2 transition-transform cursor-pointer',
      variants: {
         selected: {
            true: 'border-neutral-950 scale-110',
            false: 'border-transparent hover:scale-105',
         },
      },
      defaultVariants: {
         selected: false,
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
      title: 'text-22 font-bold text-neutral-950',
      subtitle: 'text-14 text-neutral-600',
      create_btn:
         'inline-flex items-center gap-2 px-primary py-2 text-13 font-semibold text-neutral-50 bg-neutral-900 rounded-primary hover:bg-neutral-950 transition-colors cursor-pointer shrink-0',
   },
   presets: {
      bar: 'flex flex-wrap items-center gap-2 p-3 bg-neutral-50 border border-utility-300 rounded-secondary',
      label: 'text-12 font-semibold text-neutral-600',
      btn: 'inline-flex items-center gap-1.5 px-2.5 py-1 text-12 font-semibold text-neutral-800 bg-neutral-100 border border-utility-300 rounded-primary hover:bg-neutral-200 transition-colors cursor-pointer',
      dot: 'size-2 rounded-full shrink-0',
   },
   grid: {
      list: 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-primary',
      card: 'flex flex-col justify-between gap-3 p-primary bg-neutral-50 border border-utility-300 rounded-secondary shadow-xs',
      top: 'flex items-start justify-between gap-2',
      title_group: 'flex flex-col gap-1 min-w-0',
      pill: 'inline-flex w-fit items-center gap-1.5 px-2.5 py-1 text-13 font-bold text-neutral-950 bg-neutral-100 border border-utility-200 rounded-full',
      code: 'text-11 font-mono text-neutral-500',
      system_badge:
         'inline-flex items-center gap-1 px-2 py-0.5 text-10 font-bold uppercase text-neutral-800 bg-neutral-200 rounded-full shrink-0',
      desc: 'text-12 text-neutral-600 leading-relaxed',
      perms_list: 'flex flex-wrap items-center gap-1.5',
      perm_on:
         'px-2 py-0.5 text-11 font-semibold text-success-800 bg-success-100 rounded-primary',
      perm_off:
         'px-2 py-0.5 text-11 font-medium text-neutral-400 bg-neutral-100 rounded-primary line-through',
      footer: 'flex items-center justify-between gap-2 pt-2 border-t border-utility-200',
      meta: 'flex items-center gap-2 text-12 text-neutral-600',
      actions: 'inline-flex items-center gap-1.5',
   },
   form: {
      input: 'w-full text-13 text-neutral-900 bg-transparent border-0',
      select: 'w-full text-13 text-neutral-900 bg-transparent border-0 cursor-pointer',
      textarea: 'w-full min-h-16 text-13 text-neutral-900 bg-transparent border-0 resize-y',
      swatches: 'sm:col-span-2 flex flex-col gap-1.5',
      swatches_label: 'text-12 font-semibold text-neutral-700',
      swatches_row: 'flex flex-wrap items-center gap-2',
      swatch: themes.swatch,
      perms_box:
         'sm:col-span-2 flex flex-col gap-2 p-3 bg-neutral-100/60 border border-utility-200 rounded-primary',
      perms_title: 'text-12 font-bold text-neutral-800',
      check_item: 'flex items-start gap-2.5 cursor-pointer text-13 text-neutral-800',
      check_desc: 'text-11 text-neutral-500 block',
   },
};
