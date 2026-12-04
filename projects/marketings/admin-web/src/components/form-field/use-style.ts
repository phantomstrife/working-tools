import { cx, tv } from 'tailwind-variants';

import css from './style.module.css';

const themes = {
   control: tv({
      base: [
         'grid grid-cols-1 px-primary text-14 text-neutral-950 bg-neutral-50 w-full min-w-0',
         'border border-utility-300 rounded-primary transition-colors',
         'placeholder:text-neutral-400 focus-within:border-primary-500',
         '[&_input]:w-full [&_input]:min-w-0 [&_input]:bg-transparent',
         '[&_select]:w-full [&_select]:min-w-0 [&_select]:bg-transparent',
         '[&_textarea]:w-full [&_textarea]:min-w-0 [&_textarea]:bg-transparent [&_textarea]:outline-none [&_textarea]:py-2',
      ],
      variants: {
         multiline: {
            true: 'min-h-22 items-start',
            false: 'h-9.5 items-center',
         },
         error: {
            true: 'border-error-500 focus-within:border-error-600 bg-error-50/30',
            false: '',
         },
      },
      defaultVariants: {
         multiline: false,
         error: false,
      },
   }),
};

export const useStyle = {
   root: {
      wrapper: tv({
         base: ['grid gap-x-2 gap-y-1 min-w-0', css.root_wrapper],
      }),
   },
   left: {
      wrapper: cx('flex items-center gap-x-1 min-w-0 text-13 text-neutral-800', css.left_wrapper),
      icon: 'mr-1 text-neutral-500 shrink-0',
      label: 'font-medium truncate',
      required: 'text-error-600 ml-0.5 shrink-0',
   },
   right: {
      error: cx('text-12 font-medium text-error-600', css.right_error),
   },
   control: tv({
      base: [themes.control.base, css.control_wrapper],
      variants: themes.control.variants,
      defaultVariants: themes.control.defaultVariants,
   }),
   bottom: {
      hint: cx('text-12 text-neutral-500', css.bottom_hint),
   },
};
