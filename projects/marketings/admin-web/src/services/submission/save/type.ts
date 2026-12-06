export interface Request {
   id?: string;
   teamId: string;
   memberId?: string;
   eventName: string;
   eventDate: string;
   brandName: string;
   memberRoleName: string;
   submitTypeName: string;
   eventBrief: string;
   statusId?: string | null;
}

export interface Response {
   submission: AdminWeb.Database.Submission;
}

export type Service = (request: Request) => AdminWeb.Utilities.Trycatch.ResultAsync<Response>;
