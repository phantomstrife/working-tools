'use client';

import { useEffect, useRef, useState } from 'react';

import {
   isPrivateRealtimeEnabled,
   REALTIME_LIMITS,
} from '@admin-web/adapters/realtime/constants';
import { getBrowserClient } from '@admin-web/adapters/supabase/browser';

import type { RealtimeChannel } from '@supabase/supabase-js';
import type {
   RealtimeBroadcastEvent,
   RealtimeEventName,
   RealtimePayloadMap,
} from '@admin-web/adapters/realtime/type';
import type * as Types from './type';

export function useRealtimeSync(options: Types.Options): Types.Result {
   const { topics, events, enabled = true, onEvent, onReconnectSync } = options;

   const [status, setStatus] = useState<Types.RealtimeConnectionStatus>('connecting');

   const onEventRef = useRef(onEvent);
   const onReconnectRef = useRef(onReconnectSync);

   useEffect(() => {
      onEventRef.current = onEvent;
   }, [onEvent]);

   useEffect(() => {
      onReconnectRef.current = onReconnectSync;
   }, [onReconnectSync]);

   const topicsKey = topics
      .filter(Boolean)
      .slice(0, REALTIME_LIMITS.MAX_TOPICS_PER_VIEW)
      .join('|');
   const eventsKey = events.join('|');

   useEffect(() => {
      const uniqueTopics = Array.from(new Set(topicsKey ? topicsKey.split('|') : []));
      const eventList = (eventsKey ? eventsKey.split('|') : []) as RealtimeEventName[];

      if (!enabled || uniqueTopics.length === 0 || eventList.length === 0) {
         return;
      }

      const supabase = getBrowserClient();
      const isPrivate = isPrivateRealtimeEnabled();

      let activeChannels: RealtimeChannel[] = [];
      let idleTimer: ReturnType<typeof setTimeout> | null = null;
      let isPausedByIdle = false;
      let hasEverConnected = false;
      let disposed = false;

      const teardownChannels = () => {
         activeChannels.forEach((channel) => {
            void supabase.removeChannel(channel);
         });
         activeChannels = [];
      };

      const connectChannels = () => {
         if (disposed || activeChannels.length > 0) {
            return;
         }

         const statusMap = new Map<string, string>();

         uniqueTopics.forEach((topic) => {
            const channel = supabase.channel(topic, {
               config: {
                  broadcast: { self: false },
                  private: isPrivate,
               },
            });

            eventList.forEach((eventName) => {
               channel.on('broadcast', { event: eventName }, (message) => {
                  const payload = message.payload as RealtimePayloadMap[typeof eventName] | undefined;
                  if (!payload) {
                     return;
                  }
                  onEventRef.current({
                     event: eventName,
                     payload,
                  } as RealtimeBroadcastEvent);
               });
            });

            channel.subscribe((channelStatus) => {
               if (disposed) {
                  return;
               }

               statusMap.set(topic, channelStatus);

               if (channelStatus === 'SUBSCRIBED') {
                  if (hasEverConnected) {
                     onReconnectRef.current?.();
                  }
                  hasEverConnected = true;
                  setStatus('live');
               } else if (
                  channelStatus === 'CHANNEL_ERROR' ||
                  channelStatus === 'TIMED_OUT' ||
                  channelStatus === 'CLOSED'
               ) {
                  const anyLive = Array.from(statusMap.values()).some((val) => val === 'SUBSCRIBED');
                  if (!anyLive && !isPausedByIdle) {
                     setStatus('reconnecting');
                  }
               }
            });

            activeChannels.push(channel);
         });
      };

      const handleVisibilityChange = () => {
         if (disposed) {
            return;
         }

         if (document.visibilityState === 'hidden') {
            if (idleTimer) {
               clearTimeout(idleTimer);
            }
            idleTimer = setTimeout(() => {
               if (disposed || document.visibilityState !== 'hidden') {
                  return;
               }
               isPausedByIdle = true;
               teardownChannels();
               setStatus('paused');
            }, REALTIME_LIMITS.IDLE_DISCONNECT_DELAY_MS);
            return;
         }

         if (idleTimer) {
            clearTimeout(idleTimer);
            idleTimer = null;
         }

         if (isPausedByIdle) {
            isPausedByIdle = false;
            setStatus('connecting');
            connectChannels();
            onReconnectRef.current?.();
         }
      };

      const handleOnline = () => {
         if (disposed || isPausedByIdle) {
            return;
         }
         teardownChannels();
         setStatus('reconnecting');
         connectChannels();
         onReconnectRef.current?.();
      };

      connectChannels();
      document.addEventListener('visibilitychange', handleVisibilityChange);
      window.addEventListener('online', handleOnline);

      return () => {
         disposed = true;
         if (idleTimer) {
            clearTimeout(idleTimer);
         }
         document.removeEventListener('visibilitychange', handleVisibilityChange);
         window.removeEventListener('online', handleOnline);
         teardownChannels();
      };
   }, [enabled, eventsKey, topicsKey]);

   return {
      status: enabled && topicsKey ? status : 'paused',
   };
}
