export const WINNER_CSV_STANDARD_COLUMNS = [
   { key: 'prize_tier_order', header: 'Hạng giải' },
   { key: 'prize_name', header: 'Tên giải thưởng' },
   { key: 'prize_description', header: 'Mô tả giải thưởng' },
   { key: 'ticket_code', header: 'Mã vé' },
   { key: 'citizen_id', header: 'CCCD / CMND' },
   { key: 'salutation', header: 'Danh xưng' },
   { key: 'full_name', header: 'Họ và tên' },
   { key: 'email', header: 'Email' },
   { key: 'phone', header: 'Số điện thoại' },
   { key: 'representative_salutation', header: 'Danh xưng người đại diện' },
   { key: 'representative', header: 'Người đại diện' },
   { key: 'representative_phone', header: 'SĐT người đại diện' },
   { key: 'company_name', header: 'Công ty / Đơn vị' },
   { key: 'group_name', header: 'Khối / Nhóm' },
   { key: 'department', header: 'Phòng ban' },
   { key: 'sale_in_charge', header: 'Sale phụ trách' },
   { key: 'accommodation', header: 'Lưu trú' },
   { key: 'won_at', header: 'Thời gian trúng giải' },
] as const;

export type WinnerExportColumnKey = (typeof WINNER_CSV_STANDARD_COLUMNS)[number]['key'];

export const BASIC_WINNER_CSV_COLUMNS: readonly WinnerExportColumnKey[] = [
   'prize_tier_order',
   'prize_name',
   'ticket_code',
   'salutation',
   'full_name',
   'phone',
   'company_name',
   'group_name',
   'department',
   'won_at',
];
