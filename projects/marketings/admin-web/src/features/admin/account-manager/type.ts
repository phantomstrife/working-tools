import type { z } from 'zod';

import type { createAccountSchema, editAccountSchema } from './constants';

export type AccountRole = AdminWeb.Database.Account_Role;
export type AccountWithTeams = AdminWeb.Features.Admin.AccountWithTeams;
export type TeamLite = AdminWeb.Features.Admin.TeamLite;

export type CreateFormValues = z.infer<typeof createAccountSchema>;
export type EditFormValues = z.infer<typeof editAccountSchema>;

export interface Properties {
   accounts: AccountWithTeams[];
   teams: TeamLite[];
   currentAdminId: string;
}

export interface State {
   search: string;
   roleFilter: string;
   statusFilter: string;
   teamFilter: string;
   createTeamIds: string[];
   editingAccount: AccountWithTeams | null;
   editTeamIds: string[];
}
