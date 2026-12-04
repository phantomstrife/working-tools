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
};
