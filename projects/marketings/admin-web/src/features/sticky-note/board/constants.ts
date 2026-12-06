import { z } from 'zod';

export const SAVE_STICKY_NOTE_MODAL_ID = 'sticky-note-save-modal';
export const SPAWN_TASK_MODAL_ID = 'sticky-note-spawn-task-modal';
export const DELETE_STICKY_NOTE_MODAL_ID = 'sticky-note-delete-modal';

const optionalIsoDate = z
   .string()
   .refine((value) => value === '' || /^\d{4}-\d{2}-\d{2}$/.test(value), {
      message: 'features.sticky_notes.validation.invalid_date',
   });

export const stickyNoteSchema = z.object({
   submissionId: z.string(),
   teamId: z.string(),
   title: z.string().trim().min(2, 'features.sticky_notes.validation.title_required').max(200),
   content: z.string().max(4000),
   contentFormatId: z.string(),
   contentDirectionRef: z.string().max(1000),
   inputDate: optionalIsoDate,
   outputRequirement: z.string().max(1000),
   deadline: optionalIsoDate,
   statusId: z.string(),
   isChecked: z.boolean(),
   airDate: optionalIsoDate,
   notes: z.string().max(4000),
});

export const spawnTaskSchema = z
   .object({
      assigneeId: z.string().min(1, 'features.sticky_notes.validation.assignee_required'),
      reviewerId: z.string(),
      priority: z.enum(['low', 'medium', 'high', 'urgent']),
      taskType: z.enum(['task', 'content', 'design', 'video', 'review', 'bug']),
      estimatedHours: z.string(),
      title: z.string().trim().min(2, 'features.sticky_notes.validation.task_title_required').max(200),
      description: z.string().max(4000),
      startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'features.sticky_notes.validation.invalid_date'),
      deadline: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'features.sticky_notes.validation.invalid_date'),
      airDate: optionalIsoDate,
      notes: z.string().max(4000),
   })
   .refine((values) => values.deadline >= values.startDate, {
      path: ['deadline'],
      message: 'features.sticky_notes.validation.deadline_before_start',
   });

export function getTodayIsoDate(): string {
   const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Ho_Chi_Minh',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
   }).formatToParts(new Date());
   const year = parts.find((p) => p.type === 'year')?.value ?? '2026';
   const month = parts.find((p) => p.type === 'month')?.value ?? '01';
   const day = parts.find((p) => p.type === 'day')?.value ?? '01';
   return `${year}-${month}-${day}`;
}

export function addDaysIsoDate(baseDate: string, days: number): string {
   const parsed = new Date(`${baseDate}T00:00:00`);
   if (Number.isNaN(parsed.getTime())) {
      return getTodayIsoDate();
   }
   parsed.setDate(parsed.getDate() + days);
   const year = parsed.getFullYear();
   const month = String(parsed.getMonth() + 1).padStart(2, '0');
   const day = String(parsed.getDate()).padStart(2, '0');
   return `${year}-${month}-${day}`;
}

export function isHttpUrl(value: string | null): boolean {
   if (!value) {
      return false;
   }
   return /^https?:\/\/.+/i.test(value.trim());
}

export function formatIsoWeekTag(isoYear: number, weekNumber: number): string {
   return `W${String(weekNumber).padStart(2, '0')} · ${isoYear}`;
}
