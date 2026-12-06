import type { RealtimeConnectionStatus } from '@admin-web/hooks/realtime-sync/type';

export interface Properties {
   status: RealtimeConnectionStatus;
   className?: string;
}
