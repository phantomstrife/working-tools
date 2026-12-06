import { tv } from 'tailwind-variants';

const themes = {
   storage_badge: tv({
      base: 'inline-flex items-center gap-1.5 px-2.5 py-1 text-11 font-semibold rounded-full',
      variants: {
         tone: {
            neutral: 'bg-neutral-200 text-neutral-700',
            success: 'bg-success-100 text-success-800',
            warning: 'bg-warning-100 text-warning-800',
            error: 'bg-error-100 text-error-800',
         },
      },
      defaultVariants: {
         tone: 'neutral',
      },
   }),
   storage_button: tv({
      base: 'inline-flex items-center gap-1.5 px-3 py-1.5 text-12 font-semibold rounded-primary transition-colors cursor-pointer',
      variants: {
         variant: {
            primary: 'text-neutral-50 bg-neutral-900 hover:bg-neutral-950',
            secondary: 'text-neutral-800 bg-neutral-50 border border-utility-300 hover:bg-neutral-100',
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
};

export const useStyle = {
   root: {
      wrapper: 'flex flex-col gap-secondary',
   },
   header: {
      wrapper: 'flex flex-col gap-1',
      title: 'text-22 font-bold text-neutral-950',
      subtitle: 'text-14 text-neutral-600',
   },
   stats: {
      grid: 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-primary',
      card: 'flex items-start justify-between gap-primary p-secondary bg-neutral-50 border border-utility-300 rounded-secondary shadow-xs',
      content: 'flex flex-col gap-1 min-w-0',
      label: 'text-12 font-semibold uppercase tracking-wide text-neutral-500',
      value: 'text-28 font-bold text-neutral-950',
      subtext: 'text-12 text-neutral-500',
      icon_box:
         'flex size-10 items-center justify-center text-primary-600 bg-primary-100 rounded-primary shrink-0',
   },
   modules: {
      grid: 'grid grid-cols-1 md:grid-cols-2 gap-primary',
      card: 'group flex flex-col justify-between gap-primary p-secondary bg-neutral-50 border border-utility-300 rounded-secondary shadow-xs transition-colors hover:border-neutral-900',
      top: 'flex items-start gap-primary',
      icon_box:
         'flex size-11 items-center justify-center text-neutral-50 bg-neutral-900 rounded-primary shrink-0',
      body: 'flex flex-col gap-1 min-w-0',
      title: 'text-16 font-bold text-neutral-950',
      description: 'text-13 text-neutral-600 leading-relaxed',
      footer: 'flex items-center justify-end pt-2 border-t border-utility-200',
      link_label:
         'inline-flex items-center gap-1.5 text-13 font-semibold text-primary-600 group-hover:text-neutral-950 transition-colors',
   },
   storage: {
      card: 'flex flex-col gap-primary p-secondary bg-neutral-50 border border-utility-300 rounded-secondary shadow-xs',
      top: 'flex flex-col sm:flex-row sm:items-center justify-between gap-3',
      heading_group: 'flex items-start gap-3',
      icon_box:
         'flex size-10 items-center justify-center text-info-700 bg-info-100 rounded-primary shrink-0',
      title: 'text-15 font-bold text-neutral-950',
      subtitle: 'text-13 text-neutral-600',
      actions: 'flex flex-wrap items-center gap-2',
      button: themes.storage_button,
      meta_grid: 'grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-utility-200',
      meta_item: 'flex flex-col gap-1',
      meta_label: 'text-11 font-semibold uppercase tracking-wide text-neutral-500',
      meta_value: 'text-13 font-semibold text-neutral-900 break-all',
      badge: themes.storage_badge,
      message_box: 'px-3 py-2 text-12 text-warning-900 bg-warning-50 border border-warning-200 rounded-primary',
      spinner: 'animate-spin',
   },
};
