export const ATTENDANT_CSV_STANDARD_COLUMNS = [
   { key: 'ticket_code', header: 'Mã vé' },
   { key: 'salutation', header: 'Danh xưng' },
   { key: 'full_name', header: 'Họ và tên' },
   { key: 'email', header: 'Email' },
   { key: 'phone', header: 'Số điện thoại' },
   { key: 'citizen_id', header: 'CCCD / CMND' },
   { key: 'representative_salutation', header: 'Danh xưng người đại diện' },
   { key: 'representative', header: 'Người đại diện' },
   { key: 'representative_phone', header: 'SĐT người đại diện' },
   { key: 'company_name', header: 'Công ty / Đơn vị' },
   { key: 'group_name', header: 'Khối / Nhóm' },
   { key: 'department', header: 'Phòng ban' },
   { key: 'sale_in_charge', header: 'Sale phụ trách' },
   { key: 'accommodation', header: 'Lưu trú' },
   { key: 'email_status', header: 'Trạng thái email' },
   { key: 'email_sent_at', header: 'Thời gian gửi email' },
   { key: 'is_checked_in', header: 'Đã check-in' },
   { key: 'checked_in_at', header: 'Thời gian check-in' },
   { key: 'check_in_method', header: 'Phương thức check-in' },
   { key: 'is_draw_eligible', header: 'Được quay thưởng' },
   { key: 'has_won', header: 'Đã trúng giải' },
   { key: 'is_absent_forfeited', header: 'Vắng mặt (hủy giải)' },
   { key: 'created_at', header: 'Thời gian tạo' },
] as const;

export type AttendantExportColumnKey = (typeof ATTENDANT_CSV_STANDARD_COLUMNS)[number]['key'];

export const BASIC_ATTENDANT_CSV_COLUMNS: readonly AttendantExportColumnKey[] = [
   'ticket_code',
   'salutation',
   'full_name',
   'email',
   'phone',
   'company_name',
   'group_name',
   'department',
];
