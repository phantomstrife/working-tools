import type { LucideIcon } from 'lucide-react';

export type CurrentAccount = AdminWeb.Auth.CurrentAccount;

export interface Properties {
   currentAccount: CurrentAccount;
   children: AdminWeb.ReactNode;
}

export interface NavItem {
   key: string;
   href: string;
   Icon: LucideIcon;
   active: boolean;
}
