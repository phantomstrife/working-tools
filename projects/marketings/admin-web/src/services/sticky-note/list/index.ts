'use server';

import { getServerClient } from '@admin-web/adapters/supabase/server';
import { getCurrentAccount } from '@admin-web/services/account/current';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

const STICKY_NOTE_CATEGORIES: AdminWeb.Database.Master_Option_Category[] = [
   'content_format',
   'sticky_note_status',
];

export const useServicesStickyNoteList: Types.Service = async (request = {}) => {
   const { teamId, submissionId } = request;

   const result = await trycatchAsync(async () => {
      const caller = await getCurrentAccount();

      if (caller.error) {
         throw new Error('services.account.unauthenticated');
      }

      if (!caller.data.permissions.canAccessStickyNotes && !caller.data.isSuperAdmin) {
         throw new Error('services.account.access_denied');
      }

      const supabase = await getServerClient();

      const teamsPromise = caller.data.isSuperAdmin
         ? supabase
              .from('team')
              .select('id, name, slug, is_active')
              .eq('is_active', true)
              .order('name', { ascending: true })
         : caller.data.teamIds.length > 0
           ? supabase
                .from('team')
                .select('id, name, slug, is_active')
                .in('id', caller.data.teamIds)
                .eq('is_active', true)
                .order('name', { ascending: true })
           : Promise.resolve({ data: [], error: null });

      const submissionsPromise = supabase
         .from('submission')
         .select('id, team_id, event_name, event_date, iso_year, week_number')
         .order('event_date', { ascending: false })
         .order('created_at', { ascending: false });

      const optionsPromise = supabase
         .from('master_option')
         .select('id, category, code, label_i18n, color, order_index, is_active')
         .in('category', STICKY_NOTE_CATEGORIES)
         .order('order_index', { ascending: true })
         .order('created_at', { ascending: true });

      let stickyNotesQuery = supabase
         .from('sticky_note')
         .select('*')
         .order('created_at', { ascending: false });

      if (teamId) {
         stickyNotesQuery = stickyNotesQuery.eq('team_id', teamId);
      }

      if (submissionId) {
         stickyNotesQuery = stickyNotesQuery.eq('submission_id', submissionId);
      }

      const teamColumnsPromise = supabase
         .from('team_kanban_column')
         .select('team_id, column_id, order_index, is_initial, is_active')
         .eq('is_active', true)
         .order('order_index', { ascending: true });

      const globalColumnsPromise = supabase
         .from('kanban_column')
         .select('id, slug, label_i18n, color');

      const rosterPromise = supabase
         .from('team_account')
         .select('team_id, account:account_id(id, full_name, email, role, role_code, is_active)');

      const [
         teamsResult,
         submissionsResult,
         optionsResult,
         stickyNotesResult,
         teamColumnsResult,
         globalColumnsResult,
         rosterResult,
      ] = await Promise.all([
         teamsPromise,
         submissionsPromise,
         optionsPromise,
         stickyNotesQuery,
         teamColumnsPromise,
         globalColumnsPromise,
         rosterPromise,
      ]);

      if (teamsResult.error) {
         throw new Error(teamsResult.error.message || 'Failed to load teams.');
      }
      if (submissionsResult.error) {
         throw new Error(submissionsResult.error.message || 'Failed to load submissions.');
      }
      if (optionsResult.error) {
         throw new Error(optionsResult.error.message || 'Failed to load master options.');
      }
      if (stickyNotesResult.error) {
         throw new Error(stickyNotesResult.error.message || 'Failed to load sticky notes.');
      }

      const teams: AdminWeb.Features.Admin.TeamLite[] = teamsResult.data ?? [];
      const teamMap = new Map(teams.map((team) => [team.id, team]));

      const submissions: AdminWeb.Features.StickyNote.SubmissionLite[] = submissionsResult.data ?? [];
      const submissionMap = new Map(submissions.map((sub) => [sub.id, sub]));

      const allOptions: AdminWeb.Features.Submission.OptionLite[] = optionsResult.data ?? [];
      const optionMap = new Map(allOptions.map((opt) => [opt.id, opt]));

      const options: AdminWeb.Features.StickyNote.MasterOptionsBundle = {
         contentFormats: allOptions.filter((opt) => opt.category === 'content_format'),
         stickyNoteStatuses: allOptions.filter((opt) => opt.category === 'sticky_note_status'),
      };

      const columnMap = new Map<string, AdminWeb.Features.StickyNote.ColumnLite>(
         (globalColumnsResult.data ?? []).map((col) => [col.id, col]),
      );

      const initialColumnByTeam = new Map<string, AdminWeb.Features.StickyNote.ColumnLite>();
      (teamColumnsResult.data ?? []).forEach((row) => {
         const col = columnMap.get(row.column_id);
         if (!col) {
            return;
         }
         if (row.is_initial || !initialColumnByTeam.has(row.team_id)) {
            initialColumnByTeam.set(row.team_id, col);
         }
      });

      const teamInitialColumns: AdminWeb.Features.StickyNote.TeamInitialColumn[] = Array.from(
         initialColumnByTeam.entries(),
      ).map(([tId, column]) => ({
         teamId: tId,
         column,
      }));

      const accountMap = new Map<string, AdminWeb.Features.Submission.MemberLite>();
      accountMap.set(caller.data.account.id, {
         id: caller.data.account.id,
         full_name: caller.data.account.full_name,
         email: caller.data.account.email,
         role: caller.data.account.role,
      });

      const teamRoster: AdminWeb.Features.StickyNote.TeamRosterMember[] = [];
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
            teamRoster.push({
               teamId: entry.team_id,
               account: lite,
            });
         }
      });

      const rawNotes = stickyNotesResult.data ?? [];
      const noteIds = rawNotes.map((note) => note.id);

      const tasksQuery =
         noteIds.length > 0
            ? await supabase
                 .from('task')
                 .select('id, sticky_note_id, team_id, title, start_date, deadline, air_date, assignee_id, column_id')
                 .in('sticky_note_id', noteIds)
                 .order('created_at', { ascending: false })
            : { data: [], error: null };

      const missingAccountIds = new Set<string>();
      rawNotes.forEach((note) => {
         if (!accountMap.has(note.created_by)) {
            missingAccountIds.add(note.created_by);
         }
      });
      (tasksQuery.data ?? []).forEach((task) => {
         if (!accountMap.has(task.assignee_id)) {
            missingAccountIds.add(task.assignee_id);
         }
      });

      if (missingAccountIds.size > 0) {
         const extraAccounts = await supabase
            .from('account')
            .select('id, full_name, email, role')
            .in('id', Array.from(missingAccountIds));

         if (!extraAccounts.error && extraAccounts.data) {
            extraAccounts.data.forEach((account) => {
               accountMap.set(account.id, account);
            });
         }
      }

      const tasksByNoteId = new Map<string, AdminWeb.Features.StickyNote.TaskSummary[]>();
      (tasksQuery.data ?? []).forEach((task) => {
         if (!task.sticky_note_id) {
            return;
         }

         const summary: AdminWeb.Features.StickyNote.TaskSummary = {
            id: task.id,
            sticky_note_id: task.sticky_note_id,
            team_id: task.team_id,
            title: task.title,
            start_date: task.start_date,
            deadline: task.deadline,
            air_date: task.air_date,
            assignee: accountMap.get(task.assignee_id) ?? null,
            column: columnMap.get(task.column_id) ?? null,
         };

         const currentList = tasksByNoteId.get(task.sticky_note_id) ?? [];
         currentList.push(summary);
         tasksByNoteId.set(task.sticky_note_id, currentList);
      });

      const stickyNotes: AdminWeb.Features.StickyNote.StickyNoteItem[] = rawNotes.map((note) => ({
         ...note,
         team: teamMap.get(note.team_id) ?? null,
         submission: note.submission_id ? (submissionMap.get(note.submission_id) ?? null) : null,
         creator: accountMap.get(note.created_by) ?? null,
         contentFormat: note.content_format_id ? (optionMap.get(note.content_format_id) ?? null) : null,
         status: note.status_id ? (optionMap.get(note.status_id) ?? null) : null,
         tasks: tasksByNoteId.get(note.id) ?? [],
      }));

      return {
         currentAccount: caller.data,
         teams,
         submissions,
         options,
         stickyNotes,
         teamRoster,
         teamInitialColumns,
      };
   });

   return result;
};
