export type Company = Pick<
   AdminWeb.Database.Company,
   'id' | 'name' | 'industry' | 'tax_code' | 'status' | 'logo_url'
>;

export interface Response {
   companies: Company[];
}

export type Service = () => AdminWeb.Utilities.Trycatch.ResultAsync<Response>;
