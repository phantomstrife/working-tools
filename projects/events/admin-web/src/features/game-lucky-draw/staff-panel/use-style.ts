import { tv } from 'tailwind-variants';

const themes = {
   role_badge: tv({
      base: 'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
      variants: {
         role: {
            FIELD_STAFF: 'bg-info-soft text-info',
            GUARD: 'bg-warning-soft text-warning',
            ADMIN: 'bg-accent text-accent-foreground',
            SUPER_ADMIN: 'bg-secondary text-secondary-foreground',
            NOT_ASSIGNED: 'bg-muted text-muted-foreground',
         },
      },
      defaultVariants: {
         role: 'FIELD_STAFF',
      },
   }),
};

export const useStyle = {
   member: {
      wrapper: 'flex items-center gap-3',
      avatar:
         'flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-[11px] font-semibold text-secondary-foreground uppercase',
      info: 'min-w-0',
      name_row: 'flex items-center gap-1.5 text-sm font-medium text-foreground',
      inactive_dot: 'size-2 rounded-full bg-destructive shrink-0',
      email: 'text-xs text-muted-foreground truncate max-w-64 sm:max-w-md',
   },
   role_badge: themes.role_badge,
};
