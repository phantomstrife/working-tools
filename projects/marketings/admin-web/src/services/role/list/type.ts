export interface RoleWithUsage extends AdminWeb.Database.WorkspaceRole {
   accountCount: number;
}

export interface Response {
   roles: RoleWithUsage[];
}

export type Service = () => AdminWeb.Utilities.Trycatch.ResultAsync<Response>;
