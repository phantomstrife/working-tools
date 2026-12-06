import type { z } from 'zod';

import type { createAccountSchema, editAccountSchema } from './constants';

export type WorkspaceRole = AdminWeb.Database.WorkspaceRole;
export type AccountWithTeams = AdminWeb.Features.Admin.AccountWithTeams;
export type TeamLite = AdminWeb.Features.Admin.TeamLite;

export type CreateFormValues = z.infer<typeof createAccountSchema>;
export type EditFormValues = z.infer<typeof editAccountSchema>;

export interface Properties {
   accounts: AccountWithTeams[];
   teams: TeamLite[];
   roles: WorkspaceRole[];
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
