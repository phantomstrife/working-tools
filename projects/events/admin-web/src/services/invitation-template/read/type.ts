export type TemplateDocument = AdminWeb.Features.InvitationTemplate.TemplateDocument;

export interface Request {
   companyId: string;
   templateId: string;
}

export interface Response {
   template: TemplateDocument;
}

export type Service = (request: Request) => AdminWeb.Utilities.Trycatch.ResultAsync<Response>;
