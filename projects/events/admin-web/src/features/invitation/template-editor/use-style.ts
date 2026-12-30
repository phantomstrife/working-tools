import { cx, tv } from 'tailwind-variants';

import css from './style.module.css';

const themes = {
   toolbar_btn: tv({
      base: 'inline-flex items-center justify-center gap-1.5 px-3 h-8 text-12 font-semibold rounded-primary border transition-colors cursor-pointer shrink-0',
      variants: {
         variant: {
            primary: 'bg-neutral-900 text-neutral-50 border-neutral-900 hover:bg-neutral-950',
            accent: 'bg-primary-600 text-neutral-50 border-primary-600 hover:bg-primary-700',
            secondary: 'bg-neutral-50 text-neutral-800 border-utility-300 hover:bg-neutral-100',
            danger: 'bg-error-50 text-error-700 border-error-200 hover:bg-error-100',
         },
         disabled: {
            true: 'opacity-50 pointer-events-none cursor-not-allowed',
            false: '',
         },
      },
      defaultVariants: {
         variant: 'secondary',
         disabled: false,
      },
   }),
   tab_btn: tv({
      base: 'flex-1 py-2 text-12 font-semibold border-b-2 transition-colors cursor-pointer text-center',
      variants: {
         active: {
            true: 'border-neutral-900 text-neutral-950 bg-neutral-50',
            false: 'border-transparent text-neutral-500 hover:text-neutral-800 bg-neutral-100/60',
         },
      },
      defaultVariants: {
         active: false,
      },
   }),
   list_card: tv({
      base: 'group flex flex-col gap-1.5 p-2 rounded-primary border transition-colors cursor-pointer',
      variants: {
         active: {
            true: 'border-primary-500 bg-primary-100/30',
            false: 'border-utility-200 bg-neutral-50 hover:border-utility-300 hover:bg-neutral-100/70',
         },
      },
      defaultVariants: {
         active: false,
      },
   }),
   layer_row: tv({
      base: 'flex items-center justify-between gap-1.5 px-2.5 py-2 rounded-primary border text-12 transition-colors cursor-pointer',
      variants: {
         selected: {
            true: 'border-primary-500 bg-primary-100/40 text-neutral-950 font-semibold',
            false: 'border-utility-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100',
         },
         hiddenLayer: {
            true: 'opacity-50',
            false: '',
         },
      },
      defaultVariants: {
         selected: false,
         hiddenLayer: false,
      },
   }),
   icon_btn: tv({
      base: 'inline-flex items-center justify-center size-7 rounded-primary border transition-colors cursor-pointer shrink-0',
      variants: {
         active: {
            true: 'bg-neutral-900 text-neutral-50 border-neutral-900',
            false: 'bg-neutral-50 text-neutral-600 border-utility-200 hover:text-neutral-950 hover:bg-neutral-100',
         },
         danger: {
            true: 'text-error-600 hover:bg-error-50 hover:border-error-200',
            false: '',
         },
         disabled: {
            true: 'opacity-40 pointer-events-none cursor-not-allowed',
            false: '',
         },
      },
      defaultVariants: {
         active: false,
         danger: false,
         disabled: false,
      },
   }),
   stage_dropzone: tv({
      base: cx(
         'relative flex items-center justify-center overflow-auto p-secondary bg-neutral-100 select-none',
         css.stage_area,
      ),
      variants: {
         dragOver: {
            true: 'ring-2 ring-inset ring-primary-500 bg-primary-100/20',
            false: '',
         },
      },
      defaultVariants: {
         dragOver: false,
      },
   }),
   canvas_layer: tv({
      base: 'absolute select-none',
      variants: {
         selected: {
            true: 'ring-2 ring-primary-500',
            false: 'hover:ring-1 hover:ring-primary-400/70',
         },
         locked: {
            true: 'cursor-default',
            false: 'cursor-move',
         },
      },
      defaultVariants: {
         selected: false,
         locked: false,
      },
   }),
   choice_card: tv({
      base: 'flex flex-col gap-0.5 p-2.5 rounded-primary border text-left transition-colors cursor-pointer',
      variants: {
         active: {
            true: 'border-neutral-900 bg-neutral-100 text-neutral-950',
            false: 'border-utility-200 bg-neutral-50 text-neutral-700 hover:border-utility-300 hover:bg-neutral-100/60',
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
};

export const useStyle = {
   root: 'relative flex flex-col h-[84vh] max-h-[56rem] min-h-[36rem] bg-neutral-50 overflow-hidden',
   hidden_input: 'hidden',
   toolbar: {
      wrapper:
         'flex flex-wrap items-center justify-between gap-2 px-primary py-2.5 bg-neutral-50 border-b border-utility-200 shrink-0',
      left: 'flex flex-wrap items-center gap-2 min-w-0',
      right: 'flex flex-wrap items-center gap-2',
      name_input:
         'h-8 w-44 sm:w-56 px-2.5 text-13 font-semibold text-neutral-950 bg-neutral-50 border border-utility-300 rounded-primary focus:outline-none focus:border-neutral-900',
      select:
         'h-8 px-2 text-12 font-medium text-neutral-800 bg-neutral-50 border border-utility-300 rounded-primary focus:outline-none focus:border-neutral-900 cursor-pointer',
      divider: 'hidden sm:block w-px h-5 bg-neutral-200 mx-0.5',
      provider_badge:
         'inline-flex items-center px-2 h-6 text-10 font-bold uppercase tracking-wider rounded-primary bg-neutral-100 text-neutral-600 border border-utility-200',
      button: themes.toolbar_btn,
   },
   workspace: cx('grid flex-1 min-h-0 overflow-hidden', css.workspace_grid),
   sidebar: {
      wrapper: cx('flex flex-col min-h-0 bg-neutral-50 border-r border-utility-200 overflow-hidden', css.sidebar_area),
      tabs: 'flex border-b border-utility-200 shrink-0',
      tab: themes.tab_btn,
      body: 'flex-1 overflow-y-auto p-2.5 flex flex-col gap-2',
      top_bar: 'flex items-center justify-between gap-2 pb-1',
      count_text: 'text-11 font-medium text-neutral-500',
      empty: 'py-8 px-3 text-center text-12 text-neutral-400',
      card: themes.list_card,
      thumb_box:
         'w-full aspect-video rounded-primary bg-neutral-100 border border-utility-200 overflow-hidden flex items-center justify-center',
      thumb_img: 'w-full h-full object-contain',
      thumb_placeholder: 'text-11 text-neutral-400',
      card_footer: 'flex items-center justify-between gap-1.5',
      card_info: 'min-w-0 flex flex-col',
      card_title: 'text-12 font-semibold text-neutral-900 truncate',
      card_meta: 'text-10 text-neutral-500',
      layer_item: themes.layer_row,
      layer_left: 'flex items-center gap-2 min-w-0 flex-1',
      layer_title: 'truncate',
      layer_actions: 'flex items-center gap-1 shrink-0',
      icon_btn: themes.icon_btn,
   },
   stage: {
      viewport: themes.stage_dropzone,
      frame_shell: 'relative shrink-0 shadow-2xl ring-1 ring-neutral-950/15',
      canvas_surface: 'relative overflow-hidden origin-top-left',
      bg_image: 'absolute inset-0 w-full h-full pointer-events-none select-none',
      snap_guide_x: 'absolute inset-y-0 left-1/2 -translate-x-1/2 w-0.5 bg-primary-500/80 pointer-events-none z-40',
      snap_guide_y: 'absolute inset-x-0 top-1/2 -translate-y-1/2 h-0.5 bg-primary-500/80 pointer-events-none z-40',
      layer_box: themes.canvas_layer,
      layer_image: 'w-full h-full block pointer-events-none select-none',
      layer_text: 'w-full whitespace-pre-wrap break-words pointer-events-none select-none',
      qr_inner: 'w-full h-full flex flex-col items-center justify-start pointer-events-none select-none',
      qr_svg_img: 'block pointer-events-none select-none',
      qr_ticket_caption: 'w-full text-center font-bold font-mono leading-none truncate pointer-events-none select-none',
      qr_badge:
         'pointer-events-none absolute -top-6 left-0 px-1.5 py-0.5 rounded-primary bg-primary-600 text-neutral-50 text-10 font-bold tracking-wide shadow-xs whitespace-nowrap',
      resize_corner:
         'absolute -right-2 -bottom-2 size-4 rounded-full bg-primary-600 border-2 border-neutral-50 shadow-md cursor-nwse-resize z-30',
      resize_east:
         'absolute -right-2 top-1/2 -translate-y-1/2 w-3.5 h-6 rounded-primary bg-primary-600 border-2 border-neutral-50 shadow-md cursor-ew-resize z-30',
      drop_hint_pill:
         'pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-neutral-900/80 text-neutral-50 text-11 font-medium shadow-lg backdrop-blur-xs',
   },
   inspector: {
      wrapper: cx(
         'flex flex-col min-h-0 bg-neutral-50 border-l border-utility-200 overflow-y-auto p-3 gap-3',
         css.inspector_area,
      ),
      section: 'flex flex-col gap-2 pb-3 border-b border-utility-200 last:border-b-0',
      section_header: 'flex items-center justify-between gap-2',
      section_title: 'text-11 font-bold uppercase tracking-wider text-neutral-500',
      row_2: 'grid grid-cols-2 gap-2',
      row_3: 'grid grid-cols-3 gap-1.5',
      field: 'flex flex-col gap-1 min-w-0',
      label: 'text-11 font-medium text-neutral-600',
      hint: 'text-11 text-neutral-500 leading-snug',
      checkbox_row: 'flex items-center gap-2 text-12 font-medium text-neutral-800 cursor-pointer select-none',
      checkbox: 'size-4 accent-neutral-900 rounded-primary cursor-pointer shrink-0',
      input:
         'h-8 w-full px-2.5 text-12 text-neutral-900 bg-neutral-50 border border-utility-300 rounded-primary focus:outline-none focus:border-neutral-900',
      textarea:
         'w-full p-2 text-12 text-neutral-900 bg-neutral-50 border border-utility-300 rounded-primary focus:outline-none focus:border-neutral-900 resize-y min-h-20',
      color_row: 'flex items-center gap-1.5',
      color_picker: 'h-8 w-10 p-0.5 bg-neutral-50 border border-utility-300 rounded-primary cursor-pointer shrink-0',
      range: 'w-full accent-neutral-900 cursor-pointer',
      btn_group: 'flex items-center gap-1 flex-wrap',
      chip_btn:
         'inline-flex items-center gap-1 px-2 py-1 text-11 font-medium text-neutral-700 bg-neutral-100 border border-utility-200 rounded-primary hover:bg-neutral-200 transition-colors cursor-pointer',
      chip_accent_btn:
         'inline-flex items-center gap-1 px-2 py-1 text-11 font-semibold text-primary-800 bg-primary-100/60 border border-primary-300 rounded-primary hover:bg-primary-100 transition-colors cursor-pointer',
      icon_btn: themes.icon_btn,
      button: themes.toolbar_btn,
   },
   batch_modal: {
      backdrop:
         'absolute inset-0 z-50 flex items-center justify-center p-primary bg-neutral-950/55 backdrop-blur-xs',
      panel:
         'flex flex-col w-full max-w-xl max-h-full bg-neutral-50 border border-utility-300 rounded-secondary shadow-2xl overflow-hidden',
      header: 'flex items-start justify-between gap-primary px-secondary py-primary border-b border-utility-200',
      header_info: 'flex flex-col gap-0.5 min-w-0',
      title: 'text-16 font-bold text-neutral-950',
      subtitle: 'text-12 text-neutral-500',
      body: 'flex flex-col gap-3.5 px-secondary py-primary overflow-y-auto',
      warning_box:
         'flex items-center justify-between gap-2 p-2.5 rounded-primary bg-warning-50 border border-warning-200 text-12 text-warning-800',
      info_box:
         'p-2.5 rounded-primary bg-info-50 border border-info-200 text-11 text-info-800 leading-relaxed',
      grid_2: 'grid grid-cols-1 sm:grid-cols-2 gap-2',
      choice_card: themes.choice_card,
      choice_title: 'text-12 font-bold text-neutral-900',
      choice_desc: 'text-11 text-neutral-500 leading-snug',
      folder_box: 'flex flex-col gap-2 p-3 rounded-primary bg-neutral-100/60 border border-utility-200',
      folder_actions: 'flex items-center gap-1.5 flex-wrap',
      folder_chips_group: 'flex flex-col gap-1',
      folder_chips_label: 'text-10 font-bold uppercase tracking-wider text-neutral-500',
      folder_preview_box:
         'flex flex-col gap-0.5 px-2.5 py-2 rounded-primary bg-neutral-50 border border-utility-200 text-11',
      folder_preview_label: 'text-10 font-semibold uppercase tracking-wider text-neutral-500',
      folder_preview_path: 'font-mono text-11 font-medium text-primary-700 break-all',
      progress_box: 'flex flex-col gap-2 p-3 rounded-primary bg-neutral-100 border border-utility-200',
      progress_top: 'flex items-center justify-between gap-2 text-12 font-semibold text-neutral-900',
      progress_track: 'w-full h-2.5 rounded-full bg-neutral-200 overflow-hidden',
      progress_fill: 'h-full bg-primary-600 transition-all duration-150',
      progress_meta: 'flex items-center justify-between gap-2 text-11 text-neutral-500',
      progress_guest: 'truncate max-w-72',
      footer:
         'flex flex-wrap items-center justify-between gap-2 px-secondary py-3 bg-neutral-100/70 border-t border-utility-200',
      footer_right: 'flex flex-wrap items-center gap-2',
   },
};
