export interface RealtimePayloadMap {
   task_moved: {
      taskId: string;
      teamId: string;
      columnId: string;
      position: number;
      submittedAt: string | null;
      actorId: string;
   };
   task_air_date_updated: {
      taskId: string;
      teamId: string;
      airDate: string | null;
      actorId: string;
   };
   task_attachment_changed: {
      taskId: string;
      teamId: string;
      delta: 1 | -1;
      actorId: string;
   };
   task_comment_changed: {
      taskId: string;
      teamId: string;
      delta: 1 | -1;
      actorId: string;
   };
   task_checklist_updated: {
      taskId: string;
      teamId: string;
      checklist: AdminWeb.Database.TaskChecklistItem[];
      actorId: string;
   };
   task_sync: {
      taskId?: string;
      teamId: string;
      actorId: string;
   };
   sticky_note_checked: {
      noteId: string;
      teamId: string;
      isChecked: boolean;
      actorId: string;
   };
   sticky_note_status_updated: {
      noteId: string;
      teamId: string;
      statusId: string | null;
      actorId: string;
   };
   sticky_note_sync: {
      noteId?: string;
      teamId: string;
      actorId: string;
   };
   submission_status_updated: {
      submissionId: string;
      teamId: string;
      statusId: string | null;
      actorId: string;
   };
   submission_sync: {
      submissionId?: string;
      teamId: string;
      actorId: string;
   };
   workflow_sync: {
      teamId: string;
      actorId: string;
   };
}

export type RealtimeEventName = keyof RealtimePayloadMap;

export type RealtimeBroadcastEvent = {
   [K in RealtimeEventName]: {
      event: K;
      payload: RealtimePayloadMap[K];
   };
}[RealtimeEventName];

export interface BroadcastMessage<K extends RealtimeEventName = RealtimeEventName> {
   topic: string;
   event: K;
   payload: RealtimePayloadMap[K];
}

export interface BroadcastWorkflowInput<K extends RealtimeEventName = RealtimeEventName> {
   teamId: string;
   memberIds?: string[];
   event: K;
   payload: RealtimePayloadMap[K];
}
