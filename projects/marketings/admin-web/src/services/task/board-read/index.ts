'use server';

import { getServerClient } from '@admin-web/adapters/supabase/server';
import { getCurrentAccount } from '@admin-web/services/account/current';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

export const useServicesTaskBoardRead: Types.Service = async (request) => {
   const { mode, teamId } = request;

   const result = await trycatchAsync(async () => {
      const caller = await getCurrentAccount();

      if (caller.error) {
         throw new Error('services.account.unauthenticated');
      }

      if (mode === 'leader' && !caller.data.permissions.canViewTeamTasks && !caller.data.isSuperAdmin) {
         throw new Error('services.account.access_denied');
      }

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
            columns: [],
            transitions: [],
            tasks: [],
            roster: [],
            stickyNotes: [],
         };
      }

      const teamColumnsPromise = supabase
         .from('team_kanban_column')
         .select('id, team_id, column_id, order_index, is_initial, is_active')
         .eq('team_id', selectedTeam.id)
         .eq('is_active', true)
         .order('order_index', { ascending: true });

      const globalColumnsPromise = supabase
         .from('kanban_column')
         .select('id, slug, label_i18n, color, is_submit_column, is_terminal, is_active')
         .eq('is_active', true);

      const transitionsPromise = supabase
         .from('kanban_transition')
         .select('*')
         .or(`team_id.is.null,team_id.eq.${selectedTeam.id}`);

      let tasksQuery = supabase
         .from('task')
         .select('*')
         .eq('team_id', selectedTeam.id)
         .order('position', { ascending: true })
         .order('deadline', { ascending: true });

      if (mode === 'member') {
         tasksQuery = tasksQuery.eq('assignee_id', caller.data.account.id);
      }

      const rosterPromise = supabase
         .from('team_account')
         .select('account:account_id(id, full_name, email, role, role_code, is_active)')
         .eq('team_id', selectedTeam.id);

      const stickyNotesPromise =
         mode === 'leader' && (caller.data.isSuperAdmin || caller.data.permissions.canAccessStickyNotes)
            ? supabase
                 .from('sticky_note')
                 .select('id, team_id, title, deadline, air_date')
                 .eq('team_id', selectedTeam.id)
                 .order('created_at', { ascending: false })
            : Promise.resolve({ data: [], error: null });

      const [
         teamColumnsResult,
         globalColumnsResult,
         transitionsResult,
         tasksResult,
         rosterResult,
         stickyNotesResult,
      ] = await Promise.all([
         teamColumnsPromise,
         globalColumnsPromise,
         transitionsPromise,
         tasksQuery,
         rosterPromise,
         stickyNotesPromise,
      ]);

      if (teamColumnsResult.error) {
         throw new Error(teamColumnsResult.error.message || 'Failed to load team columns.');
      }
      if (globalColumnsResult.error) {
         throw new Error(globalColumnsResult.error.message || 'Failed to load global columns.');
      }
      if (transitionsResult.error) {
         throw new Error(transitionsResult.error.message || 'Failed to load transition rules.');
      }
      if (tasksResult.error) {
         throw new Error(tasksResult.error.message || 'Failed to load tasks.');
      }

      const globalColMap = new Map((globalColumnsResult.data ?? []).map((col) => [col.id, col]));
      const columns: AdminWeb.Features.Kanban.BoardColumn[] = [];

      (teamColumnsResult.data ?? []).forEach((tc) => {
         const globalCol = globalColMap.get(tc.column_id);
         if (!globalCol) {
            return;
         }
         columns.push({
            teamColumnId: tc.id,
            columnId: globalCol.id,
            slug: globalCol.slug,
            label_i18n: globalCol.label_i18n,
            color: globalCol.color,
            order_index: tc.order_index,
            is_initial: tc.is_initial,
            is_submit_column: globalCol.is_submit_column,
            is_terminal: globalCol.is_terminal,
         });
      });

      const activeColumnIdSet = new Set(columns.map((col) => col.columnId));
      const transitionPairMap = new Map<string, AdminWeb.Features.Kanban.EffectiveTransition>();

      const rawTransitions = transitionsResult.data ?? [];
      rawTransitions
         .filter((rule) => rule.team_id === null)
         .forEach((rule) => {
            if (!activeColumnIdSet.has(rule.from_column_id) || !activeColumnIdSet.has(rule.to_column_id)) {
               return;
            }
            const pairKey = `${rule.from_column_id}:${rule.to_column_id}`;
            transitionPairMap.set(pairKey, {
               id: rule.id,
               from_column_id: rule.from_column_id,
               to_column_id: rule.to_column_id,
               allowed_roles: rule.allowed_roles,
               required_fields: rule.required_fields ?? [],
               popup_prompt_i18n: rule.popup_prompt_i18n,
               is_active: rule.is_active,
               isTeamOverride: false,
            });
         });

      rawTransitions
         .filter((rule) => rule.team_id === selectedTeam.id)
         .forEach((rule) => {
            if (!activeColumnIdSet.has(rule.from_column_id) || !activeColumnIdSet.has(rule.to_column_id)) {
               return;
            }
            const pairKey = `${rule.from_column_id}:${rule.to_column_id}`;
            transitionPairMap.set(pairKey, {
               id: rule.id,
               from_column_id: rule.from_column_id,
               to_column_id: rule.to_column_id,
               allowed_roles: rule.allowed_roles,
               required_fields: rule.required_fields ?? [],
               popup_prompt_i18n: rule.popup_prompt_i18n,
               is_active: rule.is_active,
               isTeamOverride: true,
            });
         });

      const transitions = Array.from(transitionPairMap.values());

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

      const stickyNotes: AdminWeb.Features.Kanban.StickyNoteLite[] = stickyNotesResult.data ?? [];
      const stickyNoteMap = new Map(stickyNotes.map((note) => [note.id, note]));

      const rawTasks = tasksResult.data ?? [];
      const taskIds = rawTasks.map((task) => task.id);

      const attachmentCounts = new Map<string, number>();
      const commentCounts = new Map<string, number>();
      if (taskIds.length > 0) {
         const [attachmentsResult, commentsResult] = await Promise.all([
            supabase.from('task_attachment').select('task_id').in('task_id', taskIds),
            supabase.from('task_comment').select('task_id').in('task_id', taskIds),
         ]);

         if (!attachmentsResult.error && attachmentsResult.data) {
            attachmentsResult.data.forEach((row) => {
               attachmentCounts.set(row.task_id, (attachmentCounts.get(row.task_id) ?? 0) + 1);
            });
         }

         if (!commentsResult.error && commentsResult.data) {
            commentsResult.data.forEach((row) => {
               commentCounts.set(row.task_id, (commentCounts.get(row.task_id) ?? 0) + 1);
            });
         }
      }

      if (rawTasks.length > 0) {
         const missingIds = new Set<string>();
         rawTasks.forEach((task) => {
            if (!accountMap.has(task.assignee_id)) {
               missingIds.add(task.assignee_id);
            }
            if (task.reviewer_id && !accountMap.has(task.reviewer_id)) {
               missingIds.add(task.reviewer_id);
            }
            if (!accountMap.has(task.created_by)) {
               missingIds.add(task.created_by);
            }
         });

         if (missingIds.size > 0) {
            const extraAccounts = await supabase
               .from('account')
               .select('id, full_name, email, role, role_code')
               .in('id', Array.from(missingIds));

            if (!extraAccounts.error && extraAccounts.data) {
               extraAccounts.data.forEach((account) => {
                  accountMap.set(account.id, account);
               });
            }
         }
      }

      const tasks: AdminWeb.Features.Kanban.TaskCardItem[] = rawTasks.map((task) => ({
         ...task,
         assignee: accountMap.get(task.assignee_id) ?? null,
         reviewer: task.reviewer_id ? (accountMap.get(task.reviewer_id) ?? null) : null,
         creator: accountMap.get(task.created_by) ?? null,
         stickyNote: task.sticky_note_id ? (stickyNoteMap.get(task.sticky_note_id) ?? null) : null,
         attachmentCount: attachmentCounts.get(task.id) ?? 0,
         commentCount: commentCounts.get(task.id) ?? 0,
      }));

      return {
         currentAccount: caller.data,
         teams,
         selectedTeam,
         columns,
         transitions,
         tasks,
         roster,
         stickyNotes,
      };
   });

   return result;
};
