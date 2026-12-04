import * as fs from 'fs';
import * as path from 'path';

export const DEFAULT_MASTER_OPTIONS = [
   // brand
   {
      id: '30000000-0000-4000-8000-000000000001',
      category: 'brand',
      code: 'brand_core',
      label_i18n: { en: 'Core Brand', vi: 'Thương hiệu chính' },
      color: '#0036e5',
      order_index: 0,
      is_active: true,
   },
   {
      id: '30000000-0000-4000-8000-000000000002',
      category: 'brand',
      code: 'brand_retail',
      label_i18n: { en: 'Retail & Commerce', vi: 'Bán lẻ & Thương mại' },
      color: '#0089ea',
      order_index: 1,
      is_active: true,
   },
   {
      id: '30000000-0000-4000-8000-000000000003',
      category: 'brand',
      code: 'brand_corporate',
      label_i18n: { en: 'Corporate PR', vi: 'Truyền thông doanh nghiệp' },
      color: '#7f22fe',
      order_index: 2,
      is_active: true,
   },

   // submit_type
   {
      id: '30000000-0000-4000-8000-000000000004',
      category: 'submit_type',
      code: 'campaign_launch',
      label_i18n: { en: 'Campaign Launch', vi: 'Ra mắt chiến dịch' },
      color: '#0036e5',
      order_index: 0,
      is_active: true,
   },
   {
      id: '30000000-0000-4000-8000-000000000005',
      category: 'submit_type',
      code: 'event_coverage',
      label_i18n: { en: 'Event Coverage', vi: 'Truyền thông sự kiện' },
      color: '#0092b8',
      order_index: 1,
      is_active: true,
   },
   {
      id: '30000000-0000-4000-8000-000000000006',
      category: 'submit_type',
      code: 'always_on',
      label_i18n: { en: 'Always-On Content', vi: 'Nội dung định kỳ' },
      color: '#00a63e',
      order_index: 2,
      is_active: true,
   },
   {
      id: '30000000-0000-4000-8000-000000000007',
      category: 'submit_type',
      code: 'ad_hoc_request',
      label_i18n: { en: 'Ad-Hoc Request', vi: 'Yêu cầu phát sinh' },
      color: '#d08700',
      order_index: 3,
      is_active: true,
   },

   // member_role
   {
      id: '30000000-0000-4000-8000-000000000008',
      category: 'member_role',
      code: 'copywriter',
      label_i18n: { en: 'Copywriter', vi: 'Nội dung (Copywriter)' },
      color: '#2563eb',
      order_index: 0,
      is_active: true,
   },
   {
      id: '30000000-0000-4000-8000-000000000009',
      category: 'member_role',
      code: 'designer',
      label_i18n: { en: 'Graphic Designer', vi: 'Thiết kế đồ họa' },
      color: '#7c3aed',
      order_index: 1,
      is_active: true,
   },
   {
      id: '30000000-0000-4000-8000-000000000010',
      category: 'member_role',
      code: 'video_editor',
      label_i18n: { en: 'Video Producer / Editor', vi: 'Sản xuất & Dựng video' },
      color: '#db2777',
      order_index: 2,
      is_active: true,
   },
   {
      id: '30000000-0000-4000-8000-000000000011',
      category: 'member_role',
      code: 'account_planner',
      label_i18n: { en: 'Account / Planner', vi: 'Điều phối & Kế hoạch' },
      color: '#059669',
      order_index: 3,
      is_active: true,
   },

   // content_format
   {
      id: '30000000-0000-4000-8000-000000000012',
      category: 'content_format',
      code: 'short_video',
      label_i18n: { en: 'Short Video (Reels / TikTok)', vi: 'Video ngắn (Reels / TikTok)' },
      color: '#e11d48',
      order_index: 0,
      is_active: true,
   },
   {
      id: '30000000-0000-4000-8000-000000000013',
      category: 'content_format',
      code: 'carousel_post',
      label_i18n: { en: 'Social Carousel', vi: 'Bài đăng nhiều ảnh (Carousel)' },
      color: '#2563eb',
      order_index: 1,
      is_active: true,
   },
   {
      id: '30000000-0000-4000-8000-000000000014',
      category: 'content_format',
      code: 'single_kv',
      label_i18n: { en: 'Key Visual / Single Banner', vi: 'Key Visual / Ảnh đơn' },
      color: '#7c3aed',
      order_index: 2,
      is_active: true,
   },
   {
      id: '30000000-0000-4000-8000-000000000015',
      category: 'content_format',
      code: 'pr_article',
      label_i18n: { en: 'Article / Blog / PR', vi: 'Bài viết PR / Blog' },
      color: '#0d9488',
      order_index: 3,
      is_active: true,
   },

   // submission_status
   {
      id: '30000000-0000-4000-8000-000000000016',
      category: 'submission_status',
      code: 'new',
      label_i18n: { en: 'New Submission', vi: 'Mới gửi' },
      color: '#2563eb',
      order_index: 0,
      is_active: true,
   },
   {
      id: '30000000-0000-4000-8000-000000000017',
      category: 'submission_status',
      code: 'in_brainstorm',
      label_i18n: { en: 'In Brainstorm', vi: 'Đang lên ý tưởng' },
      color: '#d97706',
      order_index: 1,
      is_active: true,
   },
   {
      id: '30000000-0000-4000-8000-000000000018',
      category: 'submission_status',
      code: 'planned',
      label_i18n: { en: 'Planned into Tasks', vi: 'Đã phân rã công việc' },
      color: '#16a34a',
      order_index: 2,
      is_active: true,
   },
   {
      id: '30000000-0000-4000-8000-000000000019',
      category: 'submission_status',
      code: 'archived',
      label_i18n: { en: 'Archived', vi: 'Đã lưu trữ' },
      color: '#64748b',
      order_index: 3,
      is_active: true,
   },

   // sticky_note_status
   {
      id: '30000000-0000-4000-8000-000000000020',
      category: 'sticky_note_status',
      code: 'ideation',
      label_i18n: { en: 'Ideation', vi: 'Đang phác thảo' },
      color: '#64748b',
      order_index: 0,
      is_active: true,
   },
   {
      id: '30000000-0000-4000-8000-000000000021',
      category: 'sticky_note_status',
      code: 'approved',
      label_i18n: { en: 'Approved for Production', vi: 'Đã duyệt sản xuất' },
      color: '#2563eb',
      order_index: 1,
      is_active: true,
   },
   {
      id: '30000000-0000-4000-8000-000000000022',
      category: 'sticky_note_status',
      code: 'in_production',
      label_i18n: { en: 'In Production', vi: 'Đang sản xuất' },
      color: '#d97706',
      order_index: 2,
      is_active: true,
   },
   {
      id: '30000000-0000-4000-8000-000000000023',
      category: 'sticky_note_status',
      code: 'published',
      label_i18n: { en: 'Published / Aired', vi: 'Đã đăng / Phát sóng' },
      color: '#16a34a',
      order_index: 3,
      is_active: true,
   },
] as const;

const toCsvJson = (value: unknown): string => `"${JSON.stringify(value).replace(/"/g, '""')}"`;

if (process.argv[1]?.endsWith('master-option.ts')) {
   const csvDir = 'src/assets/seeds';
   const csvFile = path.join(csvDir, 'master_option.csv');
   fs.mkdirSync(csvDir, { recursive: true });

   const stream = fs.createWriteStream(csvFile);
   stream.write('id,category,code,label_i18n,color,order_index,is_active,created_at,updated_at\n');

   for (const opt of DEFAULT_MASTER_OPTIONS) {
      stream.write(
         `${opt.id},${opt.category},${opt.code},${toCsvJson(opt.label_i18n)},${opt.color},${opt.order_index},${opt.is_active},2026-01-01T00:00:00Z,2026-01-01T00:00:00Z\n`,
      );
   }

   stream.end();
   stream.on('finish', () => {
      console.log(`Successfully generated ${csvFile} with ${DEFAULT_MASTER_OPTIONS.length} rows.`);
   });
}
