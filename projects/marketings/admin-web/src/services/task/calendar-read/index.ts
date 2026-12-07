'use server';

import { getServerClient } from '@admin-web/adapters/supabase/server';
import { getCurrentAccount } from '@admin-web/services/account/current';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

const MONTH_REGEX = /^\d{4}-(0[1-9]|1[0-2])$/;

function formatDateIso(date: Date): string {
   const year = date.getUTCFullYear();
   const month = String(date.getUTCMonth() + 1).padStart(2, '0');
   const day = String(date.getUTCDate()).padStart(2, '0');
   return `${year}-${month}-${day}`;
}

function resolveMonthWindow(rawMonth?: string): {
   month: string;
   rangeStart: string;
   rangeEnd: string;
} {
   const now = new Date();
   const fallbackMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
   const month = rawMonth && MONTH_REGEX.test(rawMonth) ? rawMonth : fallbackMonth;

   const [yearStr, monthStr] = month.split('-');
   const year = Number(yearStr);
   const monthIndex = Number(monthStr) - 1;

   const firstOfMonth = new Date(Date.UTC(year, monthIndex, 1));
   const lastOfMonth = new Date(Date.UTC(year, monthIndex + 1, 0));

   const firstWeekday = (firstOfMonth.getUTCDay() + 6) % 7;
   const gridStart = new Date(firstOfMonth);
   gridStart.setUTCDate(firstOfMonth.getUTCDate() - firstWeekday);

   const lastWeekday = (lastOfMonth.getUTCDay() + 6) % 7;
   const gridEnd = new Date(lastOfMonth);
   gridEnd.setUTCDate(lastOfMonth.getUTCDate() + (6 - lastWeekday));

   return {
      month,
      rangeStart: formatDateIso(gridStart),
      rangeEnd: formatDateIso(gridEnd),
   };
}

export const useServicesTaskCalendarRead: Types.Service = async (request) => {
   const { mode, teamId, month: rawMonth } = request;

   const result = await trycatchAsync(async () => {
      const caller = await getCurrentAccount();

      if (caller.error) {
         throw new Error('services.account.unauthenticated');
      }

      if (mode === 'leader' && !caller.data.permissions.canViewTeamTasks && !caller.data.isSuperAdmin) {
         throw new Error('services.account.access_denied');
      }

      const { month, rangeStart, rangeEnd } = resolveMonthWindow(rawMonth);
      const supabase = await getServerClient();

      const teamsQuery = caller.data.isSuperAdmin
         ? await supabase
              .from('team')
              .select('id, name, slug, is_active')
              .eq('is_active', true)
              .order('name', { ascending: true })
         : caller.data.teamIds.length > 0
           ? await supabase
                .from('team')
                .select('id, name, slug, is_active')
                .in('id', caller.data.teamIds)
                .eq('is_active', true)
                .order('name', { ascending: true })
           : { data: [], error: null };

      if (teamsQuery.error) {
         throw new Error(teamsQuery.error.message || 'Failed to load teams.');
      }

      const teams: AdminWeb.Features.Admin.TeamLite[] = teamsQuery.data ?? [];
      const selectedTeam = (teamId ? teams.find((team) => team.id === teamId) : null) ?? teams[0] ?? null;

      if (!selectedTeam) {
         return {
            currentAccount: caller.data,
            teams,
            selectedTeam: null,
            month,
            columns: [],
            brands: [],
            roster: [],
            tasks: [],
         };
      }

      const teamColumnsPromise = supabase
         .from('team_kanban_column')
         .select('column_id, order_index, is_active')
         .eq('team_id', selectedTeam.id)
         .eq('is_active', true)
         .order('order_index', { ascending: true });

      const globalColumnsPromise = supabase
         .from('kanban_column')
         .select('id, slug, label_i18n, color, is_terminal, is_submit_column');

      let tasksQuery = supabase
         .from('task')
         .select('*')
         .eq('team_id', selectedTeam.id)
         .or(
            `and(start_date.lte.${rangeEnd},deadline.gte.${rangeStart}),and(air_date.gte.${rangeStart},air_date.lte.${rangeEnd})`,
         )
         .order('start_date', { ascending: true })
         .order('deadline', { ascending: true });

      if (mode === 'member') {
         tasksQuery = tasksQuery.eq('assignee_id', caller.data.account.id);
      }

      const rosterPromise =
         mode === 'leader'
            ? supabase
                 .from('team_account')
                 .select('account:account_id(id, full_name, email, role, role_code, is_active)')
                 .eq('team_id', selectedTeam.id)
            : Promise.resolve({ data: [], error: null });

      const [teamColsResult, globalColsResult, tasksResult, rosterResult] = await Promise.all([
         teamColumnsPromise,
         globalColumnsPromise,
         tasksQuery,
         rosterPromise,
      ]);

      if (teamColsResult.error) {
         throw new Error(teamColsResult.error.message || 'Failed to load team columns.');
      }
      if (globalColsResult.error) {
         throw new Error(globalColsResult.error.message || 'Failed to load Kanban columns.');
      }
      if (tasksResult.error) {
         throw new Error(tasksResult.error.message || 'Failed to load calendar tasks.');
      }

      const globalColMap = new Map<string, AdminWeb.Features.Calendar.ColumnBadge>(
         (globalColsResult.data ?? []).map((col) => [col.id, col]),
      );

      const columns: AdminWeb.Features.Calendar.ColumnBadge[] = [];
      (teamColsResult.data ?? []).forEach((tc) => {
         const col = globalColMap.get(tc.column_id);
         if (col) {
            columns.push(col);
         }
      });

      const accountMap = new Map<string, AdminWeb.Features.Submission.MemberLite>();
      accountMap.set(caller.data.account.id, {
         id: caller.data.account.id,
         full_name: caller.data.account.full_name,
         email: caller.data.account.email,
         role: caller.data.account.role,
         role_code: caller.data.account.role_code,
      });

      const roster: AdminWeb.Features.Submission.MemberLite[] = [];
      (rosterResult.data ?? []).forEach((entry) => {
         const account = entry.account as unknown as {
            id: string;
            full_name: string;
            email: string;
            role: AdminWeb.Database.Account_Role;
            role_code?: string;
            is_active: boolean;
         } | null;

         if (account && account.is_active) {
            const lite: AdminWeb.Features.Submission.MemberLite = {
               id: account.id,
               full_name: account.full_name,
               email: account.email,
               role: account.role,
               role_code: account.role_code,
            };
            accountMap.set(account.id, lite);
            roster.push(lite);
         }
      });

      const rawTasks = tasksResult.data ?? [];
      const taskIds = rawTasks.map((task) => task.id);

      const attachmentCounts = new Map<string, number>();
      if (taskIds.length > 0) {
         const attachResult = await supabase
            .from('task_attachment')
            .select('task_id')
            .in('task_id', taskIds);

         if (!attachResult.error && attachResult.data) {
            attachResult.data.forEach((row) => {
               attachmentCounts.set(row.task_id, (attachmentCounts.get(row.task_id) ?? 0) + 1);
            });
         }
      }

      const noteInfoMap = new Map<
         string,
         { title: string; submissionEventName: string | null; brandName: string | null }
      >();

      const missingAccountIds = new Set<string>();
      rawTasks.forEach((task) => {
         if (!accountMap.has(task.assignee_id)) {
            missingAccountIds.add(task.assignee_id);
         }
         if (task.reviewer_id && !accountMap.has(task.reviewer_id)) {
            missingAccountIds.add(task.reviewer_id);
         }
      });

      if (missingAccountIds.size > 0) {
         const extraAccountsRes = await supabase
            .from('account')
            .select('id, full_name, email, role, role_code')
            .in('id', Array.from(missingAccountIds));

         if (!extraAccountsRes.error && extraAccountsRes.data) {
            extraAccountsRes.data.forEach((acc) => {
               accountMap.set(acc.id, acc);
            });
         }
      }

      if (mode === 'leader' && rawTasks.length > 0) {
         const noteIds = Array.from(
            new Set(rawTasks.map((t) => t.sticky_note_id).filter((id): id is string => Boolean(id))),
         );

         const notesRes =
            noteIds.length > 0
               ? await supabase.from('sticky_note').select('id, title, submission_id').in('id', noteIds)
               : { data: [], error: null };

         const rawNotes = notesRes.data ?? [];
         const submissionIds = Array.from(
            new Set(rawNotes.map((n) => n.submission_id).filter((id): id is string => Boolean(id))),
         );

         const subMap = new Map<string, { event_name: string; brand_name: string }>();
         if (submissionIds.length > 0) {
            const subRes = await supabase
               .from('submission')
               .select('id, event_name, brand_name')
               .in('id', submissionIds);

            if (!subRes.error && subRes.data) {
               subRes.data.forEach((sub) => {
                  subMap.set(sub.id, { event_name: sub.event_name, brand_name: sub.brand_name });
               });
            }
         }

         rawNotes.forEach((note) => {
            const parentSub = note.submission_id ? subMap.get(note.submission_id) : undefined;
            noteInfoMap.set(note.id, {
               title: note.title,
               submissionEventName: parentSub?.event_name ?? null,
               brandName: parentSub?.brand_name?.trim() || null,
            });
         });
      }

      const brandSet = new Set<string>();
      const tasks: AdminWeb.Features.Calendar.CalendarTaskItem[] = rawTasks.map((task) => {
         const noteInfo = task.sticky_note_id ? noteInfoMap.get(task.sticky_note_id) : undefined;
         const resolvedBrandName = noteInfo?.brandName ?? null;
         if (resolvedBrandName) {
            brandSet.add(resolvedBrandName);
         }

         return {
            ...task,
            assignee: accountMap.get(task.assignee_id) ?? null,
            reviewer: task.reviewer_id ? (accountMap.get(task.reviewer_id) ?? null) : null,
            column: globalColMap.get(task.column_id) ?? null,
            brandName: resolvedBrandName,
            stickyNoteTitle: noteInfo?.title ?? null,
            submissionEventName: noteInfo?.submissionEventName ?? null,
            attachmentCount: attachmentCounts.get(task.id) ?? 0,
         };
      });

      const brands = Array.from(brandSet).sort((a, b) => a.localeCompare(b));

      return {
         currentAccount: caller.data,
         teams,
         selectedTeam,
         month,
         columns,
         brands,
         roster,
         tasks,
      };
   });

   return result;
};
