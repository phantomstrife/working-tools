import type { LucideIcon } from 'lucide-react';

export interface TabItem {
   key: 'overview' | 'accounts' | 'roles' | 'teams' | 'master_options' | 'kanban';
   href: string;
   Icon: LucideIcon;
   active: boolean;
}
