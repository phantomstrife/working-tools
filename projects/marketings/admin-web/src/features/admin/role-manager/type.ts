export interface RoleWithUsage extends AdminWeb.Database.WorkspaceRole {
   accountCount: number;
}

export interface Properties {
   roles: RoleWithUsage[];
}

export interface FormValues {
   code: string;
   labelEn: string;
   labelVi: string;
   description: string;
   color: string;
   baseRole: 'leader' | 'member';
   canViewTeamTasks: boolean;
   canManageTeamTasks: boolean;
   canAccessStickyNotes: boolean;
   canManageWorkflow: boolean;
   isActive: boolean;
}

export interface State {
   editingRole: RoleWithUsage | null;
   deletingRole: RoleWithUsage | null;
}
