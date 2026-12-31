import { tv, cx } from 'tailwind-variants';

import css from './style.module.css';

const themes = {
   control: tv({
      base: [
         'grid grid-cols-1 px-3 h-9 text-base sm:text-sm text-foreground bg-card w-full min-w-0',
         'border border-input rounded-md transition-colors',
         'placeholder:text-muted-foreground focus-within:border-primary focus-within:ring-2 focus-within:ring-ring/20',
         '[&_input]:w-full [&_input]:min-w-0 [&_input]:bg-transparent [&_select]:w-full [&_select]:min-w-0 [&_select]:bg-transparent',
      ],
      variants: {
         error: {
            true: 'border-destructive focus-within:border-destructive bg-destructive-soft/40',
         },
      },
      defaultVariants: {
         error: false,
      },
   }),
};

export const useStyle = {
   root: {
      wrapper: tv({
         base: ['grid gap-x-2 gap-y-1.5 min-w-0', css.root_wrapper],
      }),
   },
   left: {
      wrapper: cx('flex items-center gap-x-1 min-w-0', css.left_wrapper),
      icon: 'mr-1 text-muted-foreground shrink-0',
      label: 'text-sm font-medium text-foreground truncate',
      required: 'text-destructive ml-0.5 shrink-0',
   },
   right: {
      error: cx('text-xs font-medium text-destructive', css.right_error),
   },
   control: tv({
      base: [themes.control.base, css.control_wrapper],
      variants: themes.control.variants,
   }),
   bottom: {
      hint: cx('mt-0.5 text-xs text-muted-foreground', css.bottom_hint),
   },
};
