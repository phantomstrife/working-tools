import type * as Types from './type';

export const REALTIME_EVENTS: readonly Types.RealtimeEventName[] = [
   'task_moved',
   'task_air_date_updated',
   'task_attachment_changed',
   'task_comment_changed',
   'task_checklist_updated',
   'task_sync',
   'sticky_note_checked',
   'sticky_note_status_updated',
   'sticky_note_sync',
   'submission_status_updated',
   'submission_sync',
   'workflow_sync',
] as const;

export const REALTIME_LIMITS = {
   IDLE_DISCONNECT_DELAY_MS: 60_000,
   REFRESH_DEBOUNCE_MS: 300,
   MAX_TOPICS_PER_VIEW: 10,
} as const;

export function getTeamChannelTopic(teamId: string): string {
   return `wf-team-${teamId}`;
}

export function getMemberChannelTopic(accountId: string): string {
   return `wf-member-${accountId}`;
}

export function isPrivateRealtimeEnabled(): boolean {
   return (process.env.NEXT_PUBLIC_REALTIME_PRIVATE_CHANNELS ?? '').trim().toLowerCase() === 'true';
}
