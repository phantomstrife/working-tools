import { cx, tv } from 'tailwind-variants';

import css from './style.module.css';

export const useStyle = {
   stageWrapper: tv({
      base: 'relative w-screen h-screen bg-neutral-950 flex items-center justify-center overflow-hidden',
   }),
   fullscreenBtn: tv({
      base: [
         'fixed top-4 right-4 z-30 size-9 flex items-center justify-center rounded-primary',
         'bg-neutral-900/80 text-neutral-300 hover:text-neutral-50 hover:bg-neutral-800',
         'border border-neutral-700/80 shadow-lg backdrop-blur-md transition-colors cursor-pointer',
      ],
   }),
   boardCanvas: tv({
      base: cx(css.board_canvas, 'flex flex-col items-center justify-center'),
      variants: {
         stretch: {
            true: css.board_canvas_stretch,
            false: '',
         },
      },
      defaultVariants: {
         stretch: false,
      },
   }),
   winnersOverlay: tv({
      base: [
         'fixed inset-4 right-auto z-30 sm:w-80 flex flex-col rounded-secondary',
         'bg-neutral-900/95 border border-neutral-700/80 text-neutral-100 shadow-2xl backdrop-blur-md overflow-hidden',
      ],
   }),
   winnersHeader: tv({
      base: 'flex items-center justify-between gap-2 px-4 py-3 border-b border-neutral-800 bg-neutral-950/60',
   }),
   winnersHeaderLeft: tv({
      base: 'min-w-0',
   }),
   winnersTitle: tv({
      base: 'text-12 font-bold uppercase tracking-wider text-warning-400',
   }),
   winnersSubtitle: tv({
      base: 'truncate text-12 text-neutral-400',
   }),
   winnersHeaderRight: tv({
      base: 'flex items-center gap-2 shrink-0',
   }),
   winnersCountBadge: tv({
      base: [
         'px-2 py-0.5 text-11 font-bold tabular-nums rounded-primary',
         'bg-warning-950/80 text-warning-300 border border-warning-700/70',
      ],
   }),
   winnersCloseBtn: tv({
      base: [
         'w-6 h-6 grid place-items-center rounded-primary text-neutral-400',
         'hover:text-neutral-50 hover:bg-neutral-800 transition-colors cursor-pointer',
      ],
   }),
   winnersBody: tv({
      base: 'p-3 overflow-y-auto',
   }),
   winnersEmpty: tv({
      base: 'py-6 text-center text-12 text-neutral-400',
   }),
   winnersList: tv({
      base: 'flex flex-col gap-1.5 text-13',
   }),
   winnerItem: tv({
      base: 'flex items-center justify-between gap-2 px-2.5 py-2 rounded-primary bg-neutral-800/70 border border-neutral-700/60',
   }),
   winnerItemLeft: tv({
      base: 'flex items-center gap-2 min-w-0',
   }),
   winnerIndex: tv({
      base: 'text-11 font-semibold tabular-nums text-neutral-400 w-5 shrink-0',
   }),
   winnerNameBlock: tv({
      base: 'min-w-0 flex flex-col',
   }),
   winnerNameText: tv({
      base: 'truncate font-semibold text-neutral-50 text-13',
   }),
   winnerRepText: tv({
      base: 'truncate text-11 font-medium text-warning-200',
   }),
   winnerOrgText: tv({
      base: 'truncate text-11 text-neutral-400',
   }),
   winnerPhoneText: tv({
      base: 'truncate text-11 font-mono text-warning-200',
   }),
   winnerTicketBadge: tv({
      base: [
         'shrink-0 px-2 py-0.5 text-11 font-mono font-bold tracking-wider rounded-primary',
         'bg-warning-950/70 text-warning-300 border border-warning-700/50',
      ],
   }),
   infoWrapper: tv({
      base: 'flex flex-col absolute inset-x-0 bottom-8 sm:bottom-16 mx-auto w-[calc(100%-1.5rem)] sm:w-[calc(100%-2rem)] max-w-xl gap-y-3 sm:gap-y-6 info_wrapper',
   }),
   winnerBanner: tv({
      base: 'flex flex-col items-center text-center gap-y-1 sm:gap-y-1.5 winner',
   }),
   congratsLabel: tv({
      base: 'text-14 sm:text-20 font-extrabold tracking-wider text-warning-400 drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)] uppercase',
   }),
   displayNameHeading: tv({
      base: 'text-20 sm:text-26 md:text-30 font-extrabold tracking-wider text-neutral-50 drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)] uppercase',
   }),
   representativeSubLabel: tv({
      base: 'text-13 sm:text-16 font-bold tracking-wide text-neutral-100 drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]',
   }),
   companySubLabel: tv({
      base: 'text-12 sm:text-14 font-semibold tracking-wide text-warning-200 drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)]',
   }),
   winnerMetaRow: tv({
      base: 'flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-12 sm:text-14 font-bold tracking-wide text-neutral-100 drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)]',
   }),
   reelContainer: tv({
      base: 'flex justify-between items-center px-2 sm:px-3 aspect-4/1 bg-contain bg-center bg-no-repeat reel',
   }),
   prizeContainer: tv({
      base: 'grid grid-cols-[1fr_2fr] items-center justify-between gap-2 sm:gap-3 prize',
   }),
   prizeImageWrapper: tv({
      base: 'relative flex items-center justify-center w-full',
   }),
   prizeImage: tv({
      base: 'object-contain w-full max-h-20 sm:max-h-36',
      variants: {
         exhausted: {
            true: 'opacity-60 grayscale',
         },
      },
   }),
   prizeTextBox: tv({
      base: 'bg-clip-text grid place-items-center gap-y-1 bg-[radial-gradient(circle_at_center,#1e4fe0_0%,#0a1a8c_65%,#050f5c_100%)]',
   }),
   prizeTitle: tv({
      base: 'glow-text text-center font-bold uppercase leading-[1.3] tracking-wide text-18 sm:text-24 md:text-30',
   }),
   prizeRemainingLabel: tv({
      base: 'text-12 sm:text-14 font-semibold uppercase tracking-wider text-warning-300 tabular-nums',
   }),
};
