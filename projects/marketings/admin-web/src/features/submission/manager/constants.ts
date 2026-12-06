import { z } from 'zod';

export const SAVE_SUBMISSION_MODAL_ID = 'submission-save-modal';
export const DETAIL_SUBMISSION_MODAL_ID = 'submission-detail-modal';
export const DELETE_SUBMISSION_MODAL_ID = 'submission-delete-modal';

export const schema = z.object({
   teamId: z.string().min(1, 'features.submissions.validation.team_required'),
   memberId: z.string(),
   eventName: z.string().trim().min(2, 'features.submissions.validation.event_name_required').max(180),
   eventDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'features.submissions.validation.event_date_required'),
   brandName: z.string().trim().min(1, 'features.submissions.validation.brand_required').max(120),
   memberRoleName: z.string().trim().min(1, 'features.submissions.validation.member_role_required').max(120),
   submitTypeName: z.string().trim().min(1, 'features.submissions.validation.submit_type_required').max(120),
   eventBrief: z.string().trim().min(5, 'features.submissions.validation.event_brief_required').max(5000),
   statusId: z.string(),
});

export function formatIsoWeekTag(isoYear: number, weekNumber: number): string {
   const padded = String(weekNumber).padStart(2, '0');
   return `W${padded} · ${isoYear}`;
}

export function computeIsoWeekFromDate(dateStr: string): { isoYear: number; weekNumber: number } | null {
   if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
      return null;
   }

   const [yearStr, monthStr, dayStr] = dateStr.split('-');
   const utcDate = new Date(Date.UTC(Number(yearStr), Number(monthStr) - 1, Number(dayStr)));

   if (Number.isNaN(utcDate.getTime())) {
      return null;
   }

   const dayNum = utcDate.getUTCDay() || 7;
   utcDate.setUTCDate(utcDate.getUTCDate() + 4 - dayNum);
   const isoYear = utcDate.getUTCFullYear();
   const yearStart = new Date(Date.UTC(isoYear, 0, 1));
   const weekNumber = Math.ceil(((utcDate.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);

   return { isoYear, weekNumber };
}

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

export function isUpcomingWithinDays(dateStr: string, days: number): boolean {
   if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
      return false;
   }
   const todayStr = getTodayIsoDate();
   const targetMs = Date.parse(`${dateStr}T00:00:00Z`);
   const todayMs = Date.parse(`${todayStr}T00:00:00Z`);
   if (Number.isNaN(targetMs) || Number.isNaN(todayMs)) {
      return false;
   }

   const diffDays = Math.floor((targetMs - todayMs) / 86400000);
   return diffDays >= 0 && diffDays <= days;
}
