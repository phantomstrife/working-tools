export type AttendantCard = AdminWeb.Features.InvitationTemplate.AttendantCardContext;
export type Scope = Exclude<AdminWeb.Features.InvitationTemplate.ExportScope, 'SINGLE_PREVIEW'>;

export interface Request {
   gameId: string;
   scope?: Scope;
   signal?: AbortSignal;
}

export interface Response {
   attendants: AttendantCard[];
}

export type Service = (request: Request) => AdminWeb.Utilities.Trycatch.ResultAsync<Response>;
