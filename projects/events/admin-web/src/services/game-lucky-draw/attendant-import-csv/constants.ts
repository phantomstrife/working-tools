export const SALUTATION_OPTIONS: readonly AdminWeb.Features.GameLuckyDraw.Attendant.Salutation[] = [
   'Anh',
   'Chị',
   'Ông',
   'Bà',
   'Cô',
   'Chú',
   'Ngài',
] as const;

export const TICKET_CODE_ALIAS_KEYS = new Set(['ticket_code', 'ticket', 'ma_ve', 'mã_vé']);

export const CITIZEN_ID_ALIAS_KEYS = new Set([
   'citizen_id',
   'cccd',
   'cmnd',
   'cccd_/_cmnd',
   'cccd_cmnd',
   'so_cccd',
   'số_cccd',
   'so_cccd_/_cmnd',
   'số_cccd_/_cmnd',
]);

export const FULL_NAME_ALIAS_KEYS = new Set(['full_name', 'ho_va_ten', 'họ_và_tên', 'ho_ten', 'họ_tên']);

export const PHONE_ALIAS_KEYS = new Set(['phone', 'so_dien_thoai', 'số_điện_thoại', 'sdt', 'sđt']);

export const COMPANY_NAME_ALIAS_KEYS = new Set([
   'company_name',
   'company',
   'cong_ty',
   'công_ty',
   'cong_ty_/_don_vi',
   'công_ty_/_đơn_vị',
   'cong_ty_/_to_chuc',
   'công_ty_/_tổ_chức',
]);

export const GROUP_NAME_ALIAS_KEYS = new Set([
   'group_name',
   'group',
   'khoi',
   'khối',
   'nhom',
   'nhóm',
   'khoi_/_nhom',
   'khối_/_nhóm',
   'khoi_nhom',
   'khối_nhóm',
   'nhom_/_khoi',
   'nhóm_/_khối',
]);

export const DEPARTMENT_ALIAS_KEYS = new Set(['department', 'phong_ban', 'phòng_ban']);

export const SALUTATION_ALIAS_KEYS = new Set(['salutation', 'danh_xung', 'danh_xưng', 'xưng_hô', 'xung_ho']);

export const REPRESENTATIVE_SALUTATION_ALIAS_KEYS = new Set([
   'representative_salutation',
   'danh_xung_dai_dien',
   'danh_xưng_đại_diện',
   'danh_xung_nguoi_dai_dien',
   'danh_xưng_người_đại_diện',
]);

export const REPRESENTATIVE_ALIAS_KEYS = new Set(['representative', 'nguoi_dai_dien', 'người_đại_diện']);

export const REPRESENTATIVE_PHONE_ALIAS_KEYS = new Set([
   'representative_phone',
   'sdt_nguoi_dai_dien',
   'sđt_người_đại_diện',
   'sdt_dai_dien',
   'sđt_đại_diện',
]);

export const SALE_IN_CHARGE_ALIAS_KEYS = new Set(['sale_in_charge', 'sale_phu_trach', 'sale_phụ_trách']);

export const ACCOMMODATION_ALIAS_KEYS = new Set(['accommodation', 'luu_tru', 'lưu_trú']);

export const DRAW_ELIGIBLE_ALIAS_KEYS = new Set([
   'is_draw_eligible',
   'draw_eligible',
   'quyen_quay_thuong',
   'quyền_quay_thưởng',
   'duoc_quay_thuong',
   'được_quay_thưởng',
]);

export const IS_CHECKED_IN_ALIAS_KEYS = new Set([
   'is_checked_in',
   'checked_in',
   'check_in',
   'check_in_status',
   'checkin_status',
   'da_check_in',
   'đã_check_in',
   'trang_thai_check_in',
   'trạng_thái_check_in',
]);

export const CHECK_IN_METHOD_ALIAS_KEYS = new Set([
   'check_in_method',
   'check_in_type',
   'checkin_method',
   'checkin_type',
   'phuong_thuc_check_in',
   'phương_thức_check_in',
   'loai_check_in',
   'loại_check_in',
   'hinh_thuc_check_in',
   'hình_thức_check_in',
]);

export const CHECKED_IN_AT_ALIAS_KEYS = new Set([
   'checked_in_at',
   'check_in_at',
   'check_in_time',
   'checkin_time',
   'thoi_gian_check_in',
   'thời_gian_check_in',
]);

export const IGNORED_EXPORT_READONLY_KEYS = new Set([
   'id',
   'email_status',
   'trang_thai_email',
   'trạng_thái_email',
   'email_sent_at',
   'thoi_gian_gui_email',
   'thời_gian_gửi_email',
   'has_won',
   'da_trung_giai',
   'đã_trúng_giải',
   'vang_mat_(huy_giai)',
   'vắng_mặt_(hủy_giải)',
   'created_at',
   'thoi_gian_tao',
   'thời_gian_tạo',
]);

export const normalizeCsvHeaderKey = (header: string): string => {
   const normalized = header
      .trim()
      .toLowerCase()
      .replace(/[\s-]+/g, '_');

   if (TICKET_CODE_ALIAS_KEYS.has(normalized)) {
      return 'ticket_code';
   }

   if (CITIZEN_ID_ALIAS_KEYS.has(normalized)) {
      return 'citizen_id';
   }

   if (SALUTATION_ALIAS_KEYS.has(normalized)) {
      return 'salutation';
   }

   if (FULL_NAME_ALIAS_KEYS.has(normalized)) {
      return 'full_name';
   }

   if (PHONE_ALIAS_KEYS.has(normalized)) {
      return 'phone';
   }

   if (COMPANY_NAME_ALIAS_KEYS.has(normalized)) {
      return 'company_name';
   }

   if (GROUP_NAME_ALIAS_KEYS.has(normalized)) {
      return 'group_name';
   }

   if (DEPARTMENT_ALIAS_KEYS.has(normalized)) {
      return 'department';
   }

   if (REPRESENTATIVE_SALUTATION_ALIAS_KEYS.has(normalized)) {
      return 'representative_salutation';
   }

   if (REPRESENTATIVE_ALIAS_KEYS.has(normalized)) {
      return 'representative';
   }

   if (REPRESENTATIVE_PHONE_ALIAS_KEYS.has(normalized)) {
      return 'representative_phone';
   }

   if (SALE_IN_CHARGE_ALIAS_KEYS.has(normalized)) {
      return 'sale_in_charge';
   }

   if (ACCOMMODATION_ALIAS_KEYS.has(normalized)) {
      return 'accommodation';
   }

   if (DRAW_ELIGIBLE_ALIAS_KEYS.has(normalized)) {
      return 'is_draw_eligible';
   }

   if (IS_CHECKED_IN_ALIAS_KEYS.has(normalized)) {
      return 'is_checked_in';
   }

   if (CHECK_IN_METHOD_ALIAS_KEYS.has(normalized)) {
      return 'check_in_method';
   }

   if (CHECKED_IN_AT_ALIAS_KEYS.has(normalized)) {
      return 'checked_in_at';
   }

   return normalized;
};

export const parseBooleanCell = (rawValue: string): boolean | null | 'invalid' => {
   const normalized = rawValue.trim().toLowerCase();

   if (!normalized) {
      return null;
   }

   if (
      normalized === 'true' ||
      normalized === '1' ||
      normalized === 'yes' ||
      normalized === 'y' ||
      normalized === 'có' ||
      normalized === 'co'
   ) {
      return true;
   }

   if (
      normalized === 'false' ||
      normalized === '0' ||
      normalized === 'no' ||
      normalized === 'n' ||
      normalized === 'không' ||
      normalized === 'khong'
   ) {
      return false;
   }

   return 'invalid';
};

export const parseCheckInStatusCell = (rawValue: string): boolean | null | 'invalid' => {
   const base = parseBooleanCell(rawValue);

   if (base !== 'invalid') {
      return base;
   }

   const normalized = rawValue.trim().toLowerCase();

   if (normalized === 'checked_in' || normalized === 'đã check-in' || normalized === 'da check-in') {
      return true;
   }

   if (normalized === 'not_checked_in' || normalized === 'chưa check-in' || normalized === 'chua check-in') {
      return false;
   }

   return 'invalid';
};

export const parseCheckInMethodCell = (rawValue: string): AdminWeb.Database.Check_In_Method | null | 'invalid' => {
   const normalized = rawValue.trim().toLowerCase();

   if (!normalized) {
      return null;
   }

   if (
      normalized === 'qr_scan' ||
      normalized === 'qr-scan' ||
      normalized === 'qr scan' ||
      normalized === 'qr' ||
      normalized === 'quét mã qr' ||
      normalized === 'quet ma qr' ||
      normalized === 'quét qr' ||
      normalized === 'quet qr'
   ) {
      return 'QR_SCAN';
   }

   if (
      normalized === 'manual_search' ||
      normalized === 'manual-search' ||
      normalized === 'manual search' ||
      normalized === 'manual' ||
      normalized === 'tra cứu thủ công' ||
      normalized === 'tra cuu thu cong' ||
      normalized === 'thủ công' ||
      normalized === 'thu cong'
   ) {
      return 'MANUAL_SEARCH';
   }

   return 'invalid';
};

const resolve24Hour = (hour: number, meridiem?: string): number | 'invalid' => {
   if (!meridiem) {
      return hour >= 0 && hour <= 23 ? hour : 'invalid';
   }

   if (hour < 1 || hour > 12) {
      return 'invalid';
   }

   const upper = meridiem.toUpperCase();
   const isPm = upper === 'PM' || upper === 'CH';

   if (isPm) {
      return hour === 12 ? 12 : hour + 12;
   }

   return hour === 12 ? 0 : hour;
};

const buildVietnamIso = (
   year: number,
   month: number,
   day: number,
   hour: number,
   minute: number,
   second: number,
): string | 'invalid' => {
   if (
      year < 1970 ||
      year > 9999 ||
      month < 1 ||
      month > 12 ||
      day < 1 ||
      day > 31 ||
      hour < 0 ||
      hour > 23 ||
      minute < 0 ||
      minute > 59 ||
      second < 0 ||
      second > 59
   ) {
      return 'invalid';
   }

   const calendarCheck = new Date(Date.UTC(year, month - 1, day));
   if (
      calendarCheck.getUTCFullYear() !== year ||
      calendarCheck.getUTCMonth() !== month - 1 ||
      calendarCheck.getUTCDate() !== day
   ) {
      return 'invalid';
   }

   const pad2 = (value: number) => String(value).padStart(2, '0');
   const isoWithOffset = `${String(year).padStart(4, '0')}-${pad2(month)}-${pad2(day)}T${pad2(hour)}:${pad2(minute)}:${pad2(second)}+07:00`;
   const parsedDate = new Date(isoWithOffset);

   return Number.isNaN(parsedDate.getTime()) ? 'invalid' : parsedDate.toISOString();
};

export const parseCheckedInAtCell = (rawValue: string): string | null | 'invalid' => {
   const trimmed = rawValue.trim();

   if (!trimmed) {
      return null;
   }

   if (/^\d{4}-\d{2}-\d{2}[T\s]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2}|[+-]\d{2})$/i.test(trimmed)) {
      const isoDate = new Date(trimmed.replace(' ', 'T'));
      return Number.isNaN(isoDate.getTime()) ? 'invalid' : isoDate.toISOString();
   }

   const ymdMatch = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:[T\s,]+(\d{1,2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?)?$/.exec(
      trimmed,
   );
   if (ymdMatch) {
      return buildVietnamIso(
         Number(ymdMatch[1]),
         Number(ymdMatch[2]),
         Number(ymdMatch[3]),
         ymdMatch[4] ? Number(ymdMatch[4]) : 0,
         ymdMatch[5] ? Number(ymdMatch[5]) : 0,
         ymdMatch[6] ? Number(ymdMatch[6]) : 0,
      );
   }

   const timeFirstDmyMatch =
      /^(\d{1,2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?(?:\s*(SA|CH|AM|PM))?[\s,]+(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/i.exec(
         trimmed,
      );
   if (timeFirstDmyMatch) {
      const hour = resolve24Hour(Number(timeFirstDmyMatch[1]), timeFirstDmyMatch[4]);
      if (hour === 'invalid') {
         return 'invalid';
      }

      return buildVietnamIso(
         Number(timeFirstDmyMatch[7]),
         Number(timeFirstDmyMatch[6]),
         Number(timeFirstDmyMatch[5]),
         hour,
         Number(timeFirstDmyMatch[2]),
         timeFirstDmyMatch[3] ? Number(timeFirstDmyMatch[3]) : 0,
      );
   }

   const dmyMatch =
      /^(\d{1,2})[-/](\d{1,2})[-/](\d{4})(?:[\s,]+(\d{1,2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?(?:\s*(SA|CH|AM|PM))?)?$/i.exec(
         trimmed,
      );
   if (dmyMatch) {
      const hour = dmyMatch[4] ? resolve24Hour(Number(dmyMatch[4]), dmyMatch[7]) : 0;
      if (hour === 'invalid') {
         return 'invalid';
      }

      return buildVietnamIso(
         Number(dmyMatch[3]),
         Number(dmyMatch[2]),
         Number(dmyMatch[1]),
         hour,
         dmyMatch[5] ? Number(dmyMatch[5]) : 0,
         dmyMatch[6] ? Number(dmyMatch[6]) : 0,
      );
   }

   return 'invalid';
};

export const normalizeSalutation = (
   rawValue: string | null | undefined,
): AdminWeb.Features.GameLuckyDraw.Attendant.Salutation | null | 'invalid' => {
   if (rawValue === null || rawValue === undefined) {
      return null;
   }

   const trimmed = rawValue.trim();

   if (!trimmed) {
      return null;
   }

   const lowered = trimmed.toLowerCase();
   const matched = SALUTATION_OPTIONS.find((option) => option.toLowerCase() === lowered);

   return matched ?? 'invalid';
};

export const STANDARD_CSV_COLUMNS = [
   'citizen_id',
   'salutation',
   'full_name',
   'ticket_code',
   'email',
   'phone',
   'company_name',
   'group_name',
   'department',
   'representative_salutation',
   'representative',
   'representative_phone',
   'sale_in_charge',
   'accommodation',
   'is_draw_eligible',
   'is_checked_in',
   'check_in_method',
   'checked_in_at',
] as const;

export const BATCH_CHUNK_SIZE = 200;
export const FETCH_PAGE_SIZE = 1000;

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
