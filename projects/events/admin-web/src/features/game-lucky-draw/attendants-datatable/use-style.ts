import { tv } from 'tailwind-variants';

const themes = {
   status_badge: tv({
      base: 'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
      variants: {
         variant: {
            checkedIn: 'bg-success-soft text-success',
            notCheckedIn: 'bg-muted text-muted-foreground',
            winner: 'bg-warning-soft text-warning',
            absent: 'bg-destructive-soft text-destructive',
            notWinner: 'bg-muted text-muted-foreground',
            email_NOT_SENT: 'bg-muted text-muted-foreground',
            email_SENDING: 'bg-info-soft text-info animate-pulse',
            email_SENT: 'bg-success-soft text-success',
            email_FAILED: 'bg-destructive-soft text-destructive',
            accommodation_true: 'bg-info-soft text-info',
            accommodation_false: 'bg-muted text-muted-foreground',
         },
      },
      defaultVariants: {
         variant: 'notCheckedIn',
      },
   }),
   eligibility_switch: tv({
      base: 'relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border border-transparent transition-colors focus:outline-none focus:ring-2 focus:ring-ring/40 cursor-pointer',
      variants: {
         checked: {
            true: 'bg-primary',
            false: 'bg-muted-foreground/30',
         },
         pending: {
            true: 'opacity-50 pointer-events-none cursor-wait',
            false: '',
         },
      },
      defaultVariants: {
         checked: true,
         pending: false,
      },
   }),
   eligibility_thumb: tv({
      base: 'pointer-events-none inline-block size-4 rounded-full bg-card shadow-xs transition-transform',
      variants: {
         checked: {
            true: 'translate-x-4',
            false: 'translate-x-0.5',
         },
      },
      defaultVariants: {
         checked: true,
      },
   }),
};

export const useStyle = {
   cell: {
      ticket_badge:
         'num inline-flex items-center rounded-md border border-border bg-muted/60 px-2 py-0.5 text-xs font-medium text-foreground',
      status_badge: themes.status_badge,
      eligibility_switch: themes.eligibility_switch,
      eligibility_thumb: themes.eligibility_thumb,
   },
};
