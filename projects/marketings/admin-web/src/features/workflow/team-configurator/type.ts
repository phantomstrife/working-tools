import type { z } from 'zod';

import type { teamTransitionSchema } from './constants';

export type Team = AdminWeb.Database.Team;
export type KanbanColumn = AdminWeb.Database.KanbanColumn;
export type TeamKanbanColumn = AdminWeb.Database.TeamKanbanColumn;
export type KanbanTransition = AdminWeb.Database.KanbanTransition;
export type WorkspaceRole = AdminWeb.Database.WorkspaceRole;
export type TransitionRequiredField = AdminWeb.Database.TransitionRequiredField;

export type OverrideFormValues = z.infer<typeof teamTransitionSchema>;
export type ConfiguratorMode = 'admin' | 'leader';
export type TransitionSource = 'inherited' | 'override' | 'disabled_override';

export interface Properties {
   mode: ConfiguratorMode;
   teams: Team[];
   selectedTeam: Team | null;
   globalColumns: KanbanColumn[];
   teamColumns: TeamKanbanColumn[];
   globalTransitions: KanbanTransition[];
   teamTransitions: KanbanTransition[];
   roles: WorkspaceRole[];
}

export interface DraftColumn {
   columnId: string;
   isInitial: boolean;
}

export interface DraftOverride {
   key: string;
   columns: DraftColumn[];
}

export interface EffectiveTransitionRow {
   pairKey: string;
   source: TransitionSource;
   rule: KanbanTransition;
   teamOverride: KanbanTransition | null;
   globalRule: KanbanTransition | null;
}

export interface State {
   draftOverride: DraftOverride | null;
   editingOverride: KanbanTransition | null;
   deletingOverride: KanbanTransition | null;
   lockPairInModal: boolean;
}
