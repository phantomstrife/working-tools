import { tv } from 'tailwind-variants';

export const useStyle = {
   backgroundPanel: 'flex flex-col gap-2',
   backgroundToolbar: 'flex flex-wrap items-center gap-2',
   uploadBtn: tv({
      base: [
         'inline-flex items-center justify-center gap-1.5 px-primary h-8 text-12 font-semibold',
         'text-neutral-800 bg-neutral-100 border border-utility-300 rounded-primary',
         'hover:bg-neutral-200 transition-colors cursor-pointer',
      ],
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
   resetBgBtn: [
      'inline-flex items-center justify-center gap-1 px-2.5 h-8 text-12 font-medium',
      'text-error-700 bg-error-50 border border-error-200 rounded-primary',
      'hover:bg-error-100 transition-colors cursor-pointer',
   ].join(' '),
   hiddenFileInput: 'hidden',
   previewCard: [
      'flex items-center justify-between gap-2.5 p-2',
      'bg-neutral-50 border border-utility-200 rounded-primary',
   ].join(' '),
   previewLeft: 'flex items-center gap-2.5 min-w-0',
   previewThumbBox: [
      'w-16 h-10 shrink-0 rounded-primary overflow-hidden',
      'bg-neutral-900 border border-utility-200 flex items-center justify-center',
   ].join(' '),
   previewThumbImg: 'w-full h-full object-cover',
   previewMeta: 'flex flex-col min-w-0',
   previewBadge: tv({
      base: 'text-11 font-semibold',
      variants: {
         custom: {
            true: 'text-info-700',
            false: 'text-neutral-600',
         },
      },
      defaultVariants: {
         custom: false,
      },
   }),
   previewUrl: 'text-11 text-neutral-500 truncate',
   spinnerIcon: 'animate-spin shrink-0',
};
