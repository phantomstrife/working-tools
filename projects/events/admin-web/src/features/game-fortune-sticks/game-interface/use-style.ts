import { tv } from 'tailwind-variants';

import css from './style.module.css';

const themes = {
   spotlight_halo: tv({
      base: css.stage_spotlight_halo,
      variants: {
         active: {
            true: css.stage_spotlight_halo_active,
            false: '',
         },
      },
      defaultVariants: {
         active: false,
      },
   }),
   corner_icon_btn: tv({
      base: [
         'size-9 flex items-center justify-center rounded-primary border transition-colors cursor-pointer',
         'backdrop-blur-md shadow-lg',
      ],
      variants: {
         active: {
            true: 'bg-warning-500 text-neutral-950 border-warning-300',
            false: 'bg-neutral-900/80 text-neutral-200 border-neutral-700/80 hover:bg-neutral-800 hover:text-neutral-50',
         },
      },
      defaultVariants: {
         active: false,
      },
   }),
   mode_tab_btn: tv({
      base: 'px-3 py-1.5 text-12 font-bold rounded-primary transition-colors cursor-pointer',
      variants: {
         active: {
            true: 'bg-warning-400 text-neutral-950 shadow-sm',
            false: 'text-neutral-300 hover:text-neutral-50 hover:bg-neutral-800/80',
         },
         disabled: {
            true: 'opacity-50 pointer-events-none cursor-not-allowed',
            false: '',
         },
      },
      defaultVariants: {
         active: false,
         disabled: false,
      },
   }),
   primary_draw_btn: tv({
      base: [
         'px-5 py-2.5 rounded-primary text-14 font-extrabold uppercase tracking-wider',
         'inline-flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer',
      ],
      variants: {
         intent: {
            draw: 'bg-warning-400 text-neutral-950 hover:bg-warning-300 border border-warning-200',
            release: 'bg-success-500 text-neutral-950 hover:bg-success-400 border border-success-200',
         },
         disabled: {
            true: 'opacity-45 pointer-events-none cursor-not-allowed',
            false: '',
         },
      },
      defaultVariants: {
         intent: 'draw',
         disabled: false,
      },
   }),
   tickets_grid: tv({
      base: css.tickets_grid,
      variants: {
         cols: {
            cols_1: css.tickets_grid_cols_1,
            cols_2: css.tickets_grid_cols_2,
            cols_3: css.tickets_grid_cols_3,
            cols_4: css.tickets_grid_cols_4,
            cols_5: css.tickets_grid_cols_5,
         },
      },
      defaultVariants: {
         cols: 'cols_1',
      },
   }),
   ticket_body: tv({
      base: '',
      variants: {
         density: {
            hero: css.ticket_body_hero,
            comfortable: css.ticket_body_comfortable,
            compact: css.ticket_body_compact,
         },
      },
      defaultVariants: {
         density: 'comfortable',
      },
   }),
   ticket_code: tv({
      base: css.ticket_code_pill,
      variants: {
         density: {
            hero: css.ticket_code_hero,
            comfortable: css.ticket_code_comfortable,
            compact: css.ticket_code_compact,
         },
      },
      defaultVariants: {
         density: 'comfortable',
      },
   }),
   ticket_name: tv({
      base: css.ticket_winner_name,
      variants: {
         density: {
            hero: css.ticket_name_hero,
            comfortable: css.ticket_name_comfortable,
            compact: css.ticket_name_compact,
         },
      },
      defaultVariants: {
         density: 'comfortable',
      },
   }),
   ticket_thumb: tv({
      base: css.ticket_custom_thumb,
      variants: {
         compact: {
            true: css.ticket_custom_thumb_compact,
            false: '',
         },
      },
      defaultVariants: {
         compact: false,
      },
   }),
   small_chip_btn: tv({
      base: 'px-2.5 py-1.5 text-12 font-semibold rounded-primary border transition-colors cursor-pointer inline-flex items-center gap-1.5',
      variants: {
         active: {
            true: 'bg-warning-400 text-neutral-950 border-warning-300',
            false: 'bg-neutral-800 text-neutral-200 border-neutral-700 hover:bg-neutral-700 hover:text-neutral-50',
         },
      },
      defaultVariants: {
         active: false,
      },
   }),
};

export const useStyle = {
   root: {
      stage: tv({
         base: css.stage_root,
      }),
      custom_bg: css.stage_custom_bg,
      ambient_pattern: css.stage_ambient_pattern,
      spotlight_halo: themes.spotlight_halo,
   },
   header: {
      wrapper: css.stage_header,
      prize_row:
         'inline-flex items-center gap-2 px-3.5 py-1 rounded-secondary bg-neutral-950/65 border border-warning-500/40 backdrop-blur-md',
      prize_badge_text: 'text-12 font-bold uppercase tracking-wider text-warning-300 tabular-nums',
      prize_heading: css.prize_heading,
      status_pill:
         'px-4 py-1.5 rounded-secondary bg-neutral-950/70 border border-neutral-700/70 text-13 font-semibold text-neutral-100 backdrop-blur-md shadow-md',
   },
   corner_toolbar: {
      wrapper: 'fixed top-4 right-4 z-40 flex items-center gap-2',
      restore_hud_btn:
         'fixed bottom-4 right-4 z-40 px-3 py-2 rounded-primary bg-neutral-900/85 border border-neutral-700 text-12 font-semibold text-neutral-200 hover:text-neutral-50 hover:bg-neutral-800 backdrop-blur-md shadow-lg inline-flex items-center gap-1.5 cursor-pointer',
      icon_btn: themes.corner_icon_btn,
   },
   box_stage: {
      center_wrapper: css.center_stage,
      canvas_viewport: css.canvas_3d_viewport,
      canvas_3d: css.canvas_3d,
      pool_pill_anchor: css.pool_pill_anchor,
      pool_pill:
         'px-3.5 py-1 rounded-secondary bg-neutral-950/78 border border-warning-500/40 text-12 font-semibold text-warning-200 tabular-nums backdrop-blur-md shadow-md whitespace-nowrap',
   },
   hud: {
      wrapper: [
         'fixed bottom-4 left-1/2 -translate-x-1/2 z-35 w-[min(96vw,1040px)]',
         'px-4 py-3 rounded-secondary bg-neutral-950/88 border border-neutral-700/85',
         'backdrop-blur-xl shadow-2xl flex flex-col gap-2',
      ].join(' '),
      main_row: 'flex flex-wrap items-center justify-between gap-3',
      controls_group: 'flex flex-wrap items-center gap-3',
      field_box: 'flex items-center gap-2 bg-neutral-900/90 border border-neutral-800 px-3 py-1.5 rounded-primary',
      field_label: 'text-12 font-semibold text-neutral-300 whitespace-nowrap',
      prize_select:
         'bg-neutral-800 text-neutral-50 text-13 font-semibold px-2.5 py-1 rounded-primary border border-neutral-700 max-w-60 cursor-pointer',
      count_input:
         'w-20 bg-neutral-800 text-warning-300 text-14 font-extrabold text-center tabular-nums px-2 py-1 rounded-primary border border-neutral-700 focus:border-warning-400',
      max_hint: 'text-11 font-medium text-neutral-400 tabular-nums whitespace-nowrap',
      mode_group: 'flex items-center gap-1 bg-neutral-900/90 border border-neutral-800 p-1 rounded-primary',
      mode_btn: themes.mode_tab_btn,
      primary_btn: themes.primary_draw_btn,
      shortcuts_row: 'text-11 text-neutral-400 text-center truncate',
   },
   reveal: {
      backdrop: css.tickets_backdrop,
      header: 'flex flex-col items-center text-center gap-1.5 shrink-0',
      badge: 'px-3.5 py-1 rounded-secondary bg-warning-400/20 border border-warning-400/60 text-12 font-extrabold uppercase tracking-widest text-warning-300',
      title: 'text-22 sm:text-28 font-black uppercase tracking-wide text-neutral-50',
      prize_sub: 'text-14 font-bold text-warning-300',
      grid: themes.tickets_grid,
      card: css.fortune_ticket_card,
      ribbon: css.fortune_ticket_ribbon,
      ribbon_tag: 'text-10 font-extrabold uppercase tracking-widest',
      ribbon_order: 'text-11 font-mono font-bold opacity-90 tabular-nums',
      body: themes.ticket_body,
      thumb: themes.ticket_thumb,
      code: themes.ticket_code,
      name: themes.ticket_name,
      subtitle: css.ticket_subtitle,
      footer: 'flex flex-wrap items-center justify-center gap-3 shrink-0',
      pager_group:
         'flex items-center gap-2 px-3 py-1.5 rounded-primary bg-neutral-900/90 border border-neutral-700 text-neutral-200',
      pager_btn:
         'px-2.5 py-1 rounded-primary bg-neutral-800 hover:bg-neutral-700 text-12 font-semibold text-neutral-100 disabled:opacity-40 disabled:pointer-events-none cursor-pointer inline-flex items-center gap-1',
      pager_text: 'text-12 font-semibold tabular-nums px-1',
      close_btn:
         'px-6 py-2.5 rounded-primary bg-warning-400 hover:bg-warning-300 text-neutral-950 text-14 font-extrabold uppercase tracking-wider shadow-lg inline-flex items-center gap-2 cursor-pointer',
      hint: 'w-full text-center text-11 text-neutral-400',
   },
   drawer: {
      panel_left: [
         'fixed top-4 bottom-4 left-4 z-40 w-[min(92vw,360px)] flex flex-col rounded-secondary',
         'bg-neutral-900/96 border border-neutral-700/85 text-neutral-100 shadow-2xl backdrop-blur-xl overflow-hidden',
      ].join(' '),
      panel_right: [
         'fixed top-16 bottom-4 right-4 z-40 w-[min(92vw,390px)] flex flex-col rounded-secondary',
         'bg-neutral-900/96 border border-neutral-700/85 text-neutral-100 shadow-2xl backdrop-blur-xl overflow-hidden',
      ].join(' '),
      header:
         'flex items-center justify-between gap-2 px-4 py-3 border-b border-neutral-800 bg-neutral-950/70 shrink-0',
      header_info: 'min-w-0 flex flex-col',
      title: 'text-13 font-extrabold uppercase tracking-wider text-warning-400',
      subtitle: 'text-11 text-neutral-400 truncate',
      close_btn:
         'size-7 flex items-center justify-center rounded-primary text-neutral-400 hover:text-neutral-50 hover:bg-neutral-800 transition-colors cursor-pointer shrink-0',
      body: 'p-4 overflow-y-auto flex-1 flex flex-col gap-4',
      section: 'flex flex-col gap-2.5 pb-3.5 border-b border-neutral-800 last:border-b-0 last:pb-0',
      section_title: 'text-12 font-bold uppercase tracking-wider text-warning-300',
      field_label: 'text-12 font-medium text-neutral-300',
      text_input:
         'w-full bg-neutral-800 border border-neutral-700 focus:border-warning-400 rounded-primary px-3 py-1.5 text-12 text-neutral-50 placeholder:text-neutral-500',
      select_input:
         'w-full bg-neutral-800 border border-neutral-700 focus:border-warning-400 rounded-primary px-3 py-1.5 text-12 font-semibold text-neutral-50 cursor-pointer',
      btn_row: 'flex flex-wrap items-center gap-2',
      chip_btn: themes.small_chip_btn,
      danger_btn:
         'px-2.5 py-1.5 text-12 font-semibold rounded-primary border border-error-700/70 bg-error-950/60 text-error-200 hover:bg-error-900/70 transition-colors cursor-pointer inline-flex items-center gap-1.5',
      checkbox_row: 'flex items-center gap-2 text-12 text-neutral-200 cursor-pointer',
      range_row: 'flex items-center gap-3',
      range_input: 'flex-1 accent-warning-400 cursor-pointer',
      range_val: 'text-12 font-mono font-bold text-warning-300 w-10 text-right tabular-nums',
      hint_text: 'text-11 text-neutral-400 leading-relaxed',
      hidden_file: 'hidden',
      empty_text: 'py-8 text-center text-12 text-neutral-400',
      winners_list: 'flex flex-col gap-2',
      winner_row:
         'flex items-center justify-between gap-2 px-3 py-2 rounded-primary bg-neutral-800/75 border border-neutral-700/60',
      winner_left: 'min-w-0 flex items-center gap-2.5',
      winner_idx: 'text-11 font-bold text-neutral-400 tabular-nums shrink-0',
      winner_info: 'min-w-0 flex flex-col',
      winner_name: 'text-13 font-bold text-neutral-50 truncate',
      winner_meta: 'text-11 text-neutral-400 truncate',
      winner_code:
         'shrink-0 px-2 py-0.5 rounded-primary bg-warning-950/80 border border-warning-700/60 text-11 font-mono font-bold text-warning-300',
   },
};
