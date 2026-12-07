import type { z } from 'zod';

import type { kanbanColumnSchema, kanbanTransitionSchema } from './constants';

export type KanbanColumn = AdminWeb.Database.KanbanColumn;
export type KanbanTransition = AdminWeb.Database.KanbanTransition;
export type WorkspaceRole = AdminWeb.Database.WorkspaceRole;
export type TransitionRequiredField = AdminWeb.Database.TransitionRequiredField;

export type ColumnFormValues = z.infer<typeof kanbanColumnSchema>;
export type TransitionFormValues = z.infer<typeof kanbanTransitionSchema>;
export type ActiveTab = 'columns' | 'transitions';

export interface Properties {
   columns: KanbanColumn[];
   transitions: KanbanTransition[];
   roles: WorkspaceRole[];
}

export interface State {
   activeTab: ActiveTab;
   editingColumn: KanbanColumn | null;
   deletingColumn: KanbanColumn | null;
   editingTransition: KanbanTransition | null;
   deletingTransition: KanbanTransition | null;
}

export interface FlowTarget {
   transition: KanbanTransition;
   target: KanbanColumn;
}

export interface FlowRow {
   column: KanbanColumn;
   outgoing: FlowTarget[];
   blockedTargets: KanbanColumn[];
}
