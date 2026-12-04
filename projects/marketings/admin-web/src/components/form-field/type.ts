import type { LucideIcon } from 'lucide-react';

export interface Properties {
   id: string;
   className?: string;
   multiline?: boolean;
   Icon?: LucideIcon;
   label: string;
   required?: boolean;
   hint?: string;
   error?: string;
   children: AdminWeb.ReactNode;
}
