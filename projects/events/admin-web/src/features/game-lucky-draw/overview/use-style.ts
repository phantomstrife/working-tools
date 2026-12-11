import { cx, tv } from 'tailwind-variants';

import css from './style.module.css';

const themes = {
   badge: tv({
      base: [
         'flex items-center gap-1 px-primary py-1 text-13! font-medium text-neutral-800 w-fit',
         'bg-neutral-100 border border-utility-200 rounded-primary',
      ],
   }),
   icon: tv({
      base: 'text-primary-600',
      variants: {
         loading: {
            true: 'animate-spin',
         },
      },
      defaultVariants: {
         loading: false,
      },
   }),
};

export const useStyle = {
   root: {
      wrapper: 'flex flex-col gap-y-primary',
      panels_grid: 'grid grid-cols-1 xl:grid-cols-12 gap-primary items-start',
      prize_col: 'xl:col-span-7',
      staff_col: 'xl:col-span-5',
   },
   statistic: {
      wrapper: cx(
         'grid items-center justify-start gap-2.5 sm:gap-3 p-primary bg-neutral-50 border border-utility-300 rounded-primary shadow-xl',
         css.statistic_wrapper,
      ),
      name: cx('text-16 font-bold text-neutral-950 min-w-0 truncate', css.statistic_name),
      status: cx(css.statistic_status),
      prize: themes.badge({ className: css.statistic_prize }),
      staff: themes.badge({ className: css.statistic_staff }),
      tools_group: cx('flex items-center gap-2 justify-self-end', css.statistic_tool),
      tool: themes.badge({ className: 'cursor-pointer hover:bg-neutral-200/70 transition-colors' }),
      invitation_btn: [
         'inline-flex items-center gap-x-1.5 px-primary py-1 text-13 font-semibold text-neutral-800',
         'bg-neutral-50 hover:bg-neutral-100 border border-utility-300 rounded-primary transition-colors cursor-pointer whitespace-nowrap',
      ].join(' '),
      reset_btn: [
         'inline-flex items-center gap-x-1.5 px-primary py-1 text-13 font-semibold text-error-700',
         'bg-error-50 hover:bg-error-100 border border-error-200 rounded-primary transition-colors cursor-pointer whitespace-nowrap',
      ].join(' '),
      icon: themes.icon,
   },
};
