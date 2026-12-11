export type TemplateSummary = AdminWeb.Features.InvitationTemplate.TemplateSummary;
export type ProviderType = AdminWeb.Database.Storage_Provider_Type;

export interface Request {
   companyId: string;
}

export interface Response {
   provider: ProviderType;
   templates: TemplateSummary[];
}

export type Service = (request: Request) => AdminWeb.Utilities.Trycatch.ResultAsync<Response>;
