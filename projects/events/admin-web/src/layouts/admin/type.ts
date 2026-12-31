import type { LucideIcon } from 'lucide-react';

export type Account = AdminWeb.Store.Session.Account;

export interface NavItem {
   key: string;
   labelKey: string;
   href: string;
   icon: LucideIcon;
   active: boolean;
}
