import type { z } from 'zod';

import type { teamSchema } from './constants';

export type TeamWithDetails = AdminWeb.Features.Admin.TeamWithDetails;
export type RosterMember = AdminWeb.Features.Admin.RosterMember;
export type FormValues = z.infer<typeof teamSchema>;

export interface Properties {
   teams: TeamWithDetails[];
   accounts: RosterMember[];
}

export interface State {
   search: string;
   expandedTeamIds: string[];
   editingTeam: TeamWithDetails | null;
   rosterTeam: TeamWithDetails | null;
   rosterAccountIds: string[];
   rosterSearch: string;
}
