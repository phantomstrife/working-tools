import { trycatchAsync } from '@admin-web/utilities/trycatch';

import {
   getMemberChannelTopic,
   getTeamChannelTopic,
   isPrivateRealtimeEnabled,
} from './constants';

import type * as Types from './type';

export async function publishRealtimeMessages(messages: Types.BroadcastMessage[]): Promise<void> {
   if (typeof window !== 'undefined' || messages.length === 0) {
      return;
   }

   const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? '').trim().replace(/\/+$/, '');
   const serviceRoleKey = (
      process.env.SUPABASE_SERVICE_ROLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY ||
      ''
   ).trim();

   if (!supabaseUrl || !serviceRoleKey) {
      return;
   }

   const isPrivate = isPrivateRealtimeEnabled();

   await trycatchAsync(async () => {
      await fetch(`${supabaseUrl}/realtime/v1/api/broadcast`, {
         method: 'POST',
         headers: {
            apikey: serviceRoleKey,
            Authorization: `Bearer ${serviceRoleKey}`,
            'Content-Type': 'application/json',
         },
         body: JSON.stringify({
            messages: messages.map((msg) => ({
               topic: msg.topic,
               event: msg.event,
               payload: msg.payload,
               private: isPrivate,
            })),
         }),
      });
   });
}

export async function broadcastWorkflowEvent<K extends Types.RealtimeEventName>(
   input: Types.BroadcastWorkflowInput<K>,
): Promise<void> {
   const { teamId, memberIds = [], event, payload } = input;
   const messages: Types.BroadcastMessage<K>[] = [];

   if (teamId) {
      messages.push({
         topic: getTeamChannelTopic(teamId),
         event,
         payload,
      });
   }

   const uniqueMembers = Array.from(new Set(memberIds.filter(Boolean)));
   uniqueMembers.forEach((memberId) => {
      messages.push({
         topic: getMemberChannelTopic(memberId),
         event,
         payload,
      });
   });

   await publishRealtimeMessages(messages);
}

export { getMemberChannelTopic, getTeamChannelTopic, isPrivateRealtimeEnabled };
