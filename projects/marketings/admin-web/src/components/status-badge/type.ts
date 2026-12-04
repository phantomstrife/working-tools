export type Status = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';

export interface Properties {
   className?: string;
   status?: Status | null;
   children?: AdminWeb.ReactNode;
}
