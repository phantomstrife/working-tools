export interface Request {
   id?: string;
   code: string;
   labelI18n: AdminWeb.Database.I18nLabel;
   description?: string | null;
   color: string;
   baseRole: 'leader' | 'member';
   canViewTeamTasks: boolean;
   canManageTeamTasks: boolean;
   canAccessStickyNotes: boolean;
   canManageWorkflow: boolean;
   isActive: boolean;
   orderIndex?: number;
}

export interface Response {
   role: AdminWeb.Database.WorkspaceRole;
}

export type Service = (request: Request) => AdminWeb.Utilities.Trycatch.ResultAsync<Response>;
