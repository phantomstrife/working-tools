import type { LucideIcon } from 'lucide-react';

export type OverviewStats = AdminWeb.Features.Admin.OverviewStats;

export interface Properties {
   stats: OverviewStats;
}

export interface StatCard {
   key: string;
   label: string;
   value: number;
   subtext: string;
   Icon: LucideIcon;
}

export interface ModuleCard {
   key: string;
   title: string;
   description: string;
   href: string;
   Icon: LucideIcon;
}
