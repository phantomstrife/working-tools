export const ALLOWED_ROLES: AdminWeb.Database.Account_Role[] = [
   'GUARD',
   'ADMIN',
   'SUPER_ADMIN',
];

export const ATTENDANT_COLUMNS = [
   'id',
   'salutation',
   'full_name',
   'ticket_code',
   'email',
   'phone',
   'company_name',
   'group_name',
   'department',
   'sale_in_charge',
   'accommodation',
   'representative_salutation',
   'representative',
   'representative_phone',
   'is_checked_in',
   'checked_in_at',
   'check_in_method',
   //
].join(', ');

export const LOG_ACTION = {
   QR_SCAN: 'CHECKIN_QR_SCAN',
   MANUAL_SEARCH: 'CHECKIN_MANUAL_SEARCH',
} as const;
