import type {
   RealtimeBroadcastEvent,
   RealtimeEventName,
} from '@admin-web/adapters/realtime/type';

export type RealtimeConnectionStatus = 'connecting' | 'live' | 'paused' | 'reconnecting';

export interface Options {
   topics: string[];
   events: readonly RealtimeEventName[];
   enabled?: boolean;
   onEvent: (incoming: RealtimeBroadcastEvent) => void;
   onReconnectSync?: () => void;
}

export interface Result {
   status: RealtimeConnectionStatus;
}
