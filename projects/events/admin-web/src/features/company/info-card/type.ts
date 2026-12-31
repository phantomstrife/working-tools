export interface Properties {
   company: Company;
   onCompanyChange?: (company: Company) => void;
}

export interface State {
   company: Company;
}

export type Company = AdminWeb.Database.Company;

export interface ProfileField {
   key: 'industry' | 'tax_code' | 'contact_person' | 'contact_email' | 'contact_phone' | 'address';
   label: string;
   value: string | null;
   copyable?: boolean;
   spanFull?: boolean;
}
