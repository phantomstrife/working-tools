import { tv } from 'tailwind-variants';

const themes = {
   root: tv({
      base: 'flex flex-col gap-primary',
      variants: {
         compact: {
            true: 'gap-3',
            false: 'gap-primary',
         },
      },
      defaultVariants: {
         compact: false,
      },
   }),
   mode_tab: tv({
      base: 'inline-flex items-center gap-1.5 px-3 py-1.5 text-12 font-semibold rounded-primary transition-colors cursor-pointer',
      variants: {
         active: {
            true: 'bg-neutral-900 text-neutral-50',
            false: 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200',
         },
      },
      defaultVariants: {
         active: false,
      },
   }),
   dropzone: tv({
      base: [
         'flex flex-col items-center justify-center gap-2 border-2 border-dashed rounded-secondary text-center',
         'transition-colors cursor-pointer',
      ],
      variants: {
         dragging: {
            true: 'border-primary-500 bg-primary-100/50',
            false: 'border-utility-300 bg-neutral-100/50 hover:border-neutral-500 hover:bg-neutral-100',
         },
         compact: {
            true: 'p-primary',
            false: 'p-secondary',
         },
         disabled: {
            true: 'opacity-60 pointer-events-none cursor-not-allowed',
            false: '',
         },
      },
      defaultVariants: {
         dragging: false,
         compact: false,
         disabled: false,
      },
   }),
   provider_badge: tv({
      base: 'inline-flex items-center px-2 py-0.5 text-11 font-semibold rounded-full shrink-0',
      variants: {
         kind: {
            supabase: 'bg-success-100 text-success-800',
            s3: 'bg-warning-100 text-warning-800',
            link: 'bg-info-100 text-info-800',
         },
      },
      defaultVariants: {
         kind: 'supabase',
      },
   }),
   action_button: tv({
      base: 'inline-flex items-center justify-center size-8 rounded-primary border border-utility-300 bg-neutral-50 text-neutral-700 transition-colors cursor-pointer hover:bg-neutral-100',
      variants: {
         danger: {
            true: 'hover:bg-error-50 hover:border-error-300 hover:text-error-700',
            false: '',
         },
         disabled: {
            true: 'opacity-50 pointer-events-none cursor-not-allowed',
            false: '',
         },
      },
      defaultVariants: {
         danger: false,
         disabled: false,
      },
   }),
   submit_button: tv({
      base: 'inline-flex items-center justify-center gap-1.5 px-primary py-2 text-13 font-semibold text-neutral-50 bg-neutral-900 rounded-primary hover:bg-neutral-950 transition-colors cursor-pointer',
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
      wrapper: themes.root,
   },
   controls: {
      tabs: 'flex items-center gap-2',
      tab: themes.mode_tab,
      hidden_input: 'hidden',
   },
   dropzone: {
      wrapper: themes.dropzone,
      icon_box: 'flex size-10 items-center justify-center rounded-full bg-neutral-50 border border-utility-200 text-primary-600',
      title: 'text-13 font-semibold text-neutral-900',
      subtitle: 'text-12 text-neutral-500',
      uploading_row: 'inline-flex items-center gap-2 text-13 font-medium text-primary-700',
      spinner: 'animate-spin',
   },
   link_form: {
      card: 'flex flex-col gap-3 p-primary bg-neutral-100/50 border border-utility-300 rounded-secondary',
      grid: 'grid grid-cols-1 sm:grid-cols-2 gap-3',
      field: 'flex flex-col gap-1',
      label: 'text-12 font-semibold text-neutral-700',
      input: 'w-full px-3 py-2 text-13 text-neutral-900 bg-neutral-50 border border-utility-300 rounded-primary focus:border-primary-500 transition-colors',
      error: 'text-12 font-medium text-error-600',
      footer: 'flex justify-end',
      submit_button: themes.submit_button,
   },
   list: {
      wrapper: 'flex flex-col gap-2',
      header: 'flex items-center justify-between text-12 font-semibold text-neutral-600',
      empty: 'p-primary text-center text-13 text-neutral-500 bg-neutral-100/40 border border-utility-200 rounded-primary',
      items: 'flex flex-col gap-2',
      item: 'flex items-center justify-between gap-3 p-3 bg-neutral-50 border border-utility-200 rounded-primary',
      item_left: 'flex items-center gap-3 min-w-0 flex-1',
      file_icon: 'flex size-9 items-center justify-center rounded-primary bg-neutral-100 text-neutral-700 shrink-0',
      meta: 'flex flex-col gap-0.5 min-w-0 flex-1',
      name_row: 'flex items-center gap-2 min-w-0',
      name: 'text-13 font-semibold text-neutral-900 truncate',
      sub_row: 'flex flex-wrap items-center gap-2 text-11 text-neutral-500',
      provider_badge: themes.provider_badge,
      actions: 'flex items-center gap-1.5 shrink-0',
      action_button: themes.action_button,
   },
};
