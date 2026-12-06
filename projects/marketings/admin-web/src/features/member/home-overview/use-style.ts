export const useStyle = {
   root: {
      wrapper: 'flex flex-col gap-secondary',
   },
   header: {
      card: 'flex flex-col sm:flex-row sm:items-center justify-between gap-primary p-primary sm:p-secondary bg-neutral-50 border border-utility-300 rounded-secondary shadow-xs',
      text: 'flex flex-col gap-1.5',
      title: 'text-22 font-bold text-neutral-950',
      subtitle: 'text-14 text-neutral-600 leading-relaxed',
      actions: 'flex flex-wrap items-center gap-2 shrink-0',
      cta_link:
         'inline-flex items-center gap-2 px-primary py-2.5 text-13 font-semibold text-neutral-50 bg-neutral-900 rounded-primary hover:bg-neutral-950 transition-colors shrink-0',
      secondary_link:
         'inline-flex items-center gap-2 px-primary py-2.5 text-13 font-semibold text-neutral-800 bg-neutral-50 border border-utility-300 rounded-primary hover:bg-neutral-100 transition-colors shrink-0',
   },
   teams: {
      card: 'flex flex-col gap-primary p-primary sm:p-secondary bg-neutral-50 border border-utility-300 rounded-secondary shadow-xs',
      heading_row: 'flex items-center gap-2 text-16 font-bold text-neutral-950',
      grid: 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-primary',
      item: 'flex flex-col gap-1.5 p-primary bg-neutral-100/60 border border-utility-200 rounded-primary',
      item_top: 'flex items-center justify-between gap-2',
      item_name: 'text-15 font-bold text-neutral-950',
      item_slug: 'px-2 py-0.5 text-11 font-mono text-neutral-600 bg-neutral-50 border border-utility-300 rounded-primary',
      item_desc: 'text-13 text-neutral-600 line-clamp-2',
      empty: 'py-8 text-center text-14 text-neutral-500 bg-neutral-100/50 border border-dashed border-utility-300 rounded-primary',
   },
};
