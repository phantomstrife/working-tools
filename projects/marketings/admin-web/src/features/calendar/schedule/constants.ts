import type * as Types from './type';

export const CALENDAR_DAY_MODAL_ID = 'calendar-day-overflow-modal';
export const CALENDAR_TASK_MODAL_ID = 'calendar-task-detail-modal';
export const MAX_VISIBLE_DAY_ITEMS = 4;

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

export function getCurrentMonthStr(): string {
   return getTodayIsoDate().slice(0, 7);
}

export function shiftMonth(monthStr: string, deltaMonths: number): string {
   const [yearStr, mStr] = monthStr.split('-');
   const date = new Date(Date.UTC(Number(yearStr), Number(mStr) - 1 + deltaMonths, 1));
   const year = date.getUTCFullYear();
   const month = String(date.getUTCMonth() + 1).padStart(2, '0');
   return `${year}-${month}`;
}

export function formatMonthHeading(monthStr: string, locale: AdminWeb.Database.SupportedLocale): string {
   const [yearStr, mStr] = monthStr.split('-');
   const date = new Date(Date.UTC(Number(yearStr), Number(mStr) - 1, 1));

   return new Intl.DateTimeFormat(locale === 'vi' ? 'vi-VN' : 'en-US', {
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
   }).format(date);
}

export function formatDayHeading(isoDate: string, locale: AdminWeb.Database.SupportedLocale): string {
   const [yearStr, mStr, dStr] = isoDate.split('-');
   const date = new Date(Date.UTC(Number(yearStr), Number(mStr) - 1, Number(dStr)));

   return new Intl.DateTimeFormat(locale === 'vi' ? 'vi-VN' : 'en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      timeZone: 'UTC',
   }).format(date);
}

function getIsoWeek(utcDate: Date): { isoYear: number; weekNumber: number } {
   const copy = new Date(utcDate.getTime());
   const dayNum = copy.getUTCDay() || 7;
   copy.setUTCDate(copy.getUTCDate() + 4 - dayNum);
   const isoYear = copy.getUTCFullYear();
   const yearStart = new Date(Date.UTC(isoYear, 0, 1));
   const weekNumber = Math.ceil(((copy.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
   return { isoYear, weekNumber };
}

function toUtcIsoDate(date: Date): string {
   const year = date.getUTCFullYear();
   const month = String(date.getUTCMonth() + 1).padStart(2, '0');
   const day = String(date.getUTCDate()).padStart(2, '0');
   return `${year}-${month}-${day}`;
}

export function buildMonthGrid(monthStr: string, todayIso: string): Types.CalendarWeek[] {
   const [yearStr, mStr] = monthStr.split('-');
   const year = Number(yearStr);
   const monthIndex = Number(mStr) - 1;

   const firstOfMonth = new Date(Date.UTC(year, monthIndex, 1));
   const lastOfMonth = new Date(Date.UTC(year, monthIndex + 1, 0));

   const firstWeekday = (firstOfMonth.getUTCDay() + 6) % 7;
   const cursor = new Date(firstOfMonth);
   cursor.setUTCDate(firstOfMonth.getUTCDate() - firstWeekday);

   const lastWeekday = (lastOfMonth.getUTCDay() + 6) % 7;
   const gridEnd = new Date(lastOfMonth);
   gridEnd.setUTCDate(lastOfMonth.getUTCDate() + (6 - lastWeekday));

   const weeks: Types.CalendarWeek[] = [];

   while (cursor <= gridEnd) {
      const { isoYear, weekNumber } = getIsoWeek(cursor);
      const days: Types.CalendarDay[] = [];

      for (let idx = 0; idx < 7; idx += 1) {
         const isoDate = toUtcIsoDate(cursor);
         days.push({
            isoDate,
            dayNumber: cursor.getUTCDate(),
            isCurrentMonth: cursor.getUTCMonth() === monthIndex,
            isToday: isoDate === todayIso,
         });
         cursor.setUTCDate(cursor.getUTCDate() + 1);
      }

      weeks.push({
         key: `${isoYear}-W${String(weekNumber).padStart(2, '0')}`,
         isoYear,
         weekNumber,
         days,
      });
   }

   return weeks;
}

export function resolveSpanEdge(task: Types.CalendarTaskItem, isoDate: string): Types.SpanEdge {
   if (task.start_date === task.deadline) {
      return 'single';
   }
   if (isoDate === task.start_date) {
      return 'start';
   }
   if (isoDate === task.deadline) {
      return 'end';
   }
   return 'middle';
}

export function isTaskOverdue(task: Types.CalendarTaskItem, todayIso: string): boolean {
   if (task.column?.is_terminal) {
      return false;
   }
   return task.deadline < todayIso;
}

export function formatSubmittedTime(
   iso: string | null,
   locale: AdminWeb.Database.SupportedLocale = 'vi',
): string {
   if (!iso) {
      return '';
   }
   const parsed = new Date(iso);
   if (Number.isNaN(parsed.getTime())) {
      return iso;
   }
   return new Intl.DateTimeFormat(locale === 'vi' ? 'vi-VN' : 'en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: 'Asia/Ho_Chi_Minh',
   }).format(parsed);
}
