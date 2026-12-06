'use server';

import { getServerClient } from '@admin-web/adapters/supabase/server';
import { getCurrentAccount } from '@admin-web/services/account/current';
import { trycatchAsync } from '@admin-web/utilities/trycatch';

import type * as Types from './type';

const SUBMISSION_OPTION_CATEGORIES: AdminWeb.Database.Master_Option_Category[] = ['submission_status'];

export const useServicesSubmissionList: Types.Service = async (request) => {
   const { mode, teamId } = request;

   const result = await trycatchAsync(async () => {
      const caller = await getCurrentAccount();

      if (caller.error) {
         throw new Error('services.account.unauthenticated');
      }

      if (
         mode === 'leader' &&
         !caller.data.isLeader &&
         !caller.data.isSuperAdmin &&
         !caller.data.permissions.canViewTeamTasks
      ) {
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

      const optionsPromise = supabase
         .from('master_option')
         .select('id, category, code, label_i18n, color, order_index, is_active')
         .in('category', SUBMISSION_OPTION_CATEGORIES)
         .order('order_index', { ascending: true })
         .order('created_at', { ascending: true });

      let submissionsQuery = supabase
         .from('submission')
         .select('*')
         .order('event_date', { ascending: false })
         .order('created_at', { ascending: false });

      if (mode === 'member') {
         submissionsQuery = submissionsQuery.eq('member_id', caller.data.account.id);
      }

      if (teamId) {
         submissionsQuery = submissionsQuery.eq('team_id', teamId);
      }

      const [teamsResult, optionsResult, submissionsResult] = await Promise.all([
         teamsPromise,
         optionsPromise,
         submissionsQuery,
      ]);

      if (teamsResult.error) {
         throw new Error(teamsResult.error.message || 'Failed to load teams.');
      }
      if (optionsResult.error) {
         throw new Error(optionsResult.error.message || 'Failed to load master options.');
      }
      if (submissionsResult.error) {
         throw new Error(submissionsResult.error.message || 'Failed to load submissions.');
      }

      const teams: AdminWeb.Features.Admin.TeamLite[] = teamsResult.data ?? [];
      const teamMap = new Map(teams.map((team) => [team.id, team]));

      const allOptions: AdminWeb.Features.Submission.OptionLite[] = optionsResult.data ?? [];
      const optionMap = new Map(allOptions.map((option) => [option.id, option]));

      const options: AdminWeb.Features.Submission.MasterOptionsBundle = {
         submissionStatuses: allOptions.filter((option) => option.category === 'submission_status'),
      };

      const rawSubmissions = submissionsResult.data ?? [];
      const memberMap = new Map<string, AdminWeb.Features.Submission.MemberLite>();
      memberMap.set(caller.data.account.id, {
         id: caller.data.account.id,
         full_name: caller.data.account.full_name,
         email: caller.data.account.email,
         role: caller.data.account.role,
      });

      const stickyNoteCountMap = new Map<string, number>();
      const teamMembers: Types.TeamMemberOption[] = [];

      if (mode === 'leader') {
         const memberIds = Array.from(new Set(rawSubmissions.map((row) => row.member_id)));
         const submissionIds = rawSubmissions.map((row) => row.id);

         const [membersResult, stickyNotesResult, teamAssignmentsResult] = await Promise.all([
            memberIds.length > 0
               ? supabase.from('account').select('id, full_name, email, role').in('id', memberIds)
               : Promise.resolve({ data: [], error: null }),
            submissionIds.length > 0
               ? supabase.from('sticky_note').select('submission_id').in('submission_id', submissionIds)
               : Promise.resolve({ data: [], error: null }),
            caller.data.isSuperAdmin
               ? supabase
                    .from('team_account')
                    .select('team_id, account:account_id(id, full_name, email, role, is_active)')
               : Promise.resolve({ data: [], error: null }),
         ]);

         if (!membersResult.error && membersResult.data) {
            membersResult.data.forEach((account) => {
               memberMap.set(account.id, account);
            });
         }

         if (!stickyNotesResult.error && stickyNotesResult.data) {
            stickyNotesResult.data.forEach((note) => {
               if (!note.submission_id) {
                  return;
               }
               stickyNoteCountMap.set(note.submission_id, (stickyNoteCountMap.get(note.submission_id) ?? 0) + 1);
            });
         }

         if (!teamAssignmentsResult.error && teamAssignmentsResult.data) {
            teamAssignmentsResult.data.forEach((entry) => {
               const account = entry.account as unknown as {
                  id: string;
                  full_name: string;
                  email: string;
                  role: AdminWeb.Database.Account_Role;
                  is_active: boolean;
               } | null;

               if (account && account.is_active) {
                  teamMembers.push({
                     teamId: entry.team_id,
                     account: {
                        id: account.id,
                        full_name: account.full_name,
                        email: account.email,
                        role: account.role,
                     },
                  });
               }
            });
         }
      }

      const submissions: AdminWeb.Features.Submission.SubmissionItem[] = rawSubmissions.map((row) => ({
         ...row,
         team: teamMap.get(row.team_id) ?? null,
         member: memberMap.get(row.member_id) ?? null,
         status: row.status_id ? (optionMap.get(row.status_id) ?? null) : null,
         stickyNoteCount: stickyNoteCountMap.get(row.id) ?? 0,
      }));

      return {
         currentAccount: caller.data,
         teams,
         options,
         submissions,
         teamMembers,
      };
   });

   return result;
};
