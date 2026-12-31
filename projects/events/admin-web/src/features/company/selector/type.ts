export type Company = Pick<AdminWeb.Database.Company, 'id' | 'name'> &
   Partial<Pick<AdminWeb.Database.Company, 'industry' | 'tax_code' | 'status' | 'logo_url'>>;

export interface Properties {
   currentCompanyId: string;
   companies: Company[];
}
