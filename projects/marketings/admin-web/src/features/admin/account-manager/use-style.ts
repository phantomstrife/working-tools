import { tv } from 'tailwind-variants';

const themes = {
   role_badge: tv({
      base: 'inline-flex items-center px-2.5 py-0.5 text-11 font-semibold rounded-full border',
      variants: {
         role: {
            super_admin: 'bg-question-50 text-question-700 border-question-200',
            leader: 'bg-primary-100 text-primary-700 border-primary-200',
            member: 'bg-neutral-100 text-neutral-700 border-utility-300',
         },
      },
      defaultVariants: {
         role: 'member',
      },
   }),
   mode_tab: tv({
      base: 'flex-1 py-2 px-3 text-12 font-semibold rounded-primary border transition-colors cursor-pointer text-center',
      variants: {
         active: {
            true: 'bg-neutral-900 text-neutral-50 border-neutral-900',
            false: 'bg-neutral-50 text-neutral-700 border-utility-300 hover:bg-neutral-100',
         },
      },
      defaultVariants: {
         active: false,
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
   cell: {
      user_box: 'flex flex-col gap-0.5',
      name_row: 'flex items-center gap-2',
      name: 'text-14 font-semibold text-neutral-950',
      you_badge:
         'inline-flex items-center px-1.5 py-0.5 text-10 font-bold uppercase text-info-700 bg-info-100 rounded-primary',
      email: 'text-12 text-neutral-500',
      role_badge: themes.role_badge,
      teams_wrap: 'flex flex-wrap gap-1 max-w-80',
      team_pill:
         'inline-flex items-center px-2 py-0.5 text-11 font-medium text-neutral-800 bg-neutral-100 border border-utility-300 rounded-primary',
      muted: 'text-12 text-neutral-400 italic',
      date: 'text-12 text-neutral-500',
   },
   modal: {
      mode_row: 'flex flex-col sm:flex-row gap-2 sm:col-span-2',
      mode_tab: themes.mode_tab,
      section_box: 'flex flex-col gap-2 sm:col-span-2',
      section_label: 'text-13 font-medium text-neutral-800',
      teams_grid:
         'grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-44 overflow-y-auto p-2.5 bg-neutral-100/60 border border-utility-300 rounded-primary',
      team_item:
         'flex items-center gap-2.5 px-2.5 py-1.5 bg-neutral-50 border border-utility-200 rounded-primary cursor-pointer hover:border-utility-400',
      checkbox: 'size-4 accent-neutral-900 cursor-pointer shrink-0',
      team_name: 'text-13 font-medium text-neutral-900 truncate',
      toggle_box:
         'flex items-start gap-2.5 p-3 bg-neutral-100/70 border border-utility-300 rounded-primary sm:col-span-2',
      toggle_text: 'flex flex-col gap-0.5',
      toggle_title: 'text-13 font-semibold text-neutral-900',
      toggle_desc: 'text-12 text-neutral-500',
      warning_box:
         'p-3 text-12 font-medium text-warning-800 bg-warning-50 border border-warning-200 rounded-primary sm:col-span-2',
   },
};
