import type { LucideIcon } from 'lucide-react';

export type OverviewStats = AdminWeb.Features.Admin.OverviewStats;
export type StorageConfigSummary = AdminWeb.Storage.ConfigSummary;
export type StorageHealthStatus = AdminWeb.Storage.HealthStatus;

export interface Properties {
   stats: OverviewStats;
   storageSummary: StorageConfigSummary;
}

export interface State {
   health: StorageHealthStatus | null;
   isCheckingHealth: boolean;
   isEnsuringBucket: boolean;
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
