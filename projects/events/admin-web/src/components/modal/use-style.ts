import { tv } from 'tailwind-variants';

import styles from './style.module.css';

import type * as Types from './type';

const themes = {
   container: tv({
      base: 'fixed inset-0 flex items-center justify-center p-3 sm:p-primary bg-foreground/45 backdrop-blur-[2px] overflow-y-auto',
      variants: {
         isOpen: {
            true: 'z-50 opacity-100 pointer-events-auto',
            false: '-z-10 opacity-0 pointer-events-none',
         },
      },
   }),
   wrapper: tv({
      base: 'relative flex flex-col max-w-full max-h-[92dvh] bg-card border border-border shadow-xl overflow-hidden transition-all duration-200',
      variants: {
         isOpen: {
            true: 'scale-100 opacity-100',
            false: 'scale-95 opacity-0',
         },
      },
   }),
   header: tv({
      base: 'flex items-start justify-between gap-primary px-5 py-4 bg-card border-b border-border',
   }),
   close: tv({
      base: 'shrink-0 inline-flex size-8 items-center justify-center text-muted-foreground rounded-md transition-colors cursor-pointer hover:text-foreground hover:bg-muted',
   }),
   body: tv({
      base: 'flex-1 overflow-y-auto',
      variants: {
         isOpen: {
            true: 'modal-instance block',
            false: 'hidden',
         },
      },
   }),
   footer: tv({
      base: 'flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2 px-5 py-3.5 bg-muted/40 border-t border-border',
   }),
};

export function useStyle(properties: Types.Properties, state: Types.State) {
   const { style = {} } = properties;

   const {
      className,
      bodyClass = 'p-5',
      closeButtonClass,
      headerClass,
      footerClass,
      radius = 'rounded-xl',
      width = '40rem',
   } = style;

   const isOpen = state.status === 'open';

   return {
      style: {
         main: {
            container: themes.container({ isOpen }),
            wrapper: themes.wrapper({
               isOpen,
               className: [radius, styles.main_wrapper, className].filter(Boolean).join(' '),
            }),
         },
         modal: {
            header: {
               wrapper: themes.header({ className: headerClass }),
               content: 'flex flex-col gap-1 min-w-0',
               title: 'flex items-center gap-x-2 text-foreground text-lg font-semibold empty:hidden',
               description: 'text-muted-foreground text-sm',
               close: themes.close({ className: closeButtonClass }),
               close_icon: 'size-4',
            },
            body: themes.body({ isOpen, className: bodyClass }),
            footer: themes.footer({ className: footerClass }),
         },
      },
      variable: {
         '--mWidth': width,
      } as React.CSSProperties,
   };
}
