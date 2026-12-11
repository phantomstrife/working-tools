export type TemplateDocument = AdminWeb.Features.InvitationTemplate.TemplateDocument;
export type TemplateSummary = AdminWeb.Features.InvitationTemplate.TemplateSummary;
export type Layer = AdminWeb.Features.InvitationTemplate.Layer;
export type ImageFit = AdminWeb.Features.InvitationTemplate.ImageFit;

export interface SaveTemplateInput {
   id?: string;
   name: string;
   width: number;
   height: number;
   backgroundColor: string;
   backgroundImageKey: string | null;
   backgroundFit: ImageFit;
   layers: Layer[];
   thumbnailKey: string | null;
}

export interface Request {
   companyId: string;
   template: SaveTemplateInput;
}

export interface Response {
   template: TemplateDocument;
   summary: TemplateSummary;
}

export type Service = (request: Request) => AdminWeb.Utilities.Trycatch.ResultAsync<Response>;
