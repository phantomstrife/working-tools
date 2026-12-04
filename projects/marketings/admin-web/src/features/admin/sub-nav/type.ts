import type { LucideIcon } from 'lucide-react';

export interface TabItem {
   key: 'overview' | 'accounts' | 'teams' | 'master_options' | 'kanban';
   href: string;
   Icon: LucideIcon;
   active: boolean;
}
