import { z } from 'zod';

import type * as Types from './type';

export const TASK_TRANSITION_MODAL_ID = 'kanban-task-transition-modal';
export const TASK_DETAIL_MODAL_ID = 'kanban-task-detail-modal';
export const TASK_SAVE_MODAL_ID = 'kanban-task-save-modal';
export const TASK_DELETE_MODAL_ID = 'kanban-task-delete-modal';

const optionalIsoDate = z
   .string()
   .refine((value) => value === '' || /^\d{4}-\d{2}-\d{2}$/.test(value), {
      message: 'features.kanban.validation.invalid_date',
   });

export const taskSaveSchema = z
   .object({
      stickyNoteId: z.string(),
      assigneeId: z.string().min(1, 'features.kanban.validation.assignee_required'),
      reviewerId: z.string(),
      priority: z.enum(['low', 'medium', 'high', 'urgent']),
      taskType: z.enum(['task', 'content', 'design', 'video', 'review', 'bug']),
      estimatedHours: z.string(),
      labelsText: z.string().max(400),
      title: z.string().trim().min(2, 'features.kanban.validation.title_required').max(200),
      description: z.string().max(4000),
      startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'features.kanban.validation.invalid_date'),
      deadline: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'features.kanban.validation.invalid_date'),
      airDate: optionalIsoDate,
      notes: z.string().max(4000),
   })
   .refine((values) => values.deadline >= values.startDate, {
      path: ['deadline'],
      message: 'features.kanban.validation.deadline_before_start',
   });

export function evaluateTransition(params: {
   fromColumnId: string;
   toColumnId: string;
   roleCode: string;
   transitions: Types.EffectiveTransition[];
}): Types.TransitionEvaluation {
   const { fromColumnId, toColumnId, roleCode, transitions } = params;

   if (fromColumnId === toColumnId) {
      return {
         allowed: false,
         sameColumn: true,
         rule: null,
         requiredFields: [],
      };
   }

   const rule =
      transitions.find(
         (item) => item.from_column_id === fromColumnId && item.to_column_id === toColumnId,
      ) ?? null;

   if (roleCode === 'super_admin') {
      return {
         allowed: true,
         sameColumn: false,
         rule,
         requiredFields: rule && rule.is_active ? rule.required_fields : [],
      };
   }

   if (!rule || !rule.is_active || !rule.allowed_roles.includes(roleCode)) {
      return {
         allowed: false,
         sameColumn: false,
         rule,
         requiredFields: [],
      };
   }

   return {
      allowed: true,
      sameColumn: false,
      rule,
      requiredFields: rule.required_fields,
   };
}

export function parseLabelsText(raw: string): string[] {
   return Array.from(
      new Set(
         raw
            .split(',')
            .map((item) => item.trim())
            .filter((item) => item.length > 0),
      ),
   );
}

export function getChecklistProgress(items: Types.TaskChecklistItem[]): { done: number; total: number } {
   const total = items.length;
   const done = items.filter((item) => item.done).length;
   return { done, total };
}

export function getTodayIsoDate(): string {
   const parts = new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      timeZone: 'Asia/Ho_Chi_Minh',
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

export function isTaskOverdue(deadline: string, isTerminal: boolean): boolean {
   if (isTerminal) {
      return false;
   }
   return deadline < getTodayIsoDate();
}

export function formatSubmittedTimestamp(
   iso: string | null,
   locale: AdminWeb.Database.SupportedLocale = 'vi',
): string {
   if (!iso) {
      return '';
   }
   const date = new Date(iso);
   if (Number.isNaN(date.getTime())) {
      return iso;
   }
   return new Intl.DateTimeFormat(locale === 'vi' ? 'vi-VN' : 'en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: 'Asia/Ho_Chi_Minh',
   }).format(date);
}
