import * as fs from 'fs';
import * as path from 'path';

export const DEFAULT_KANBAN_COLUMNS = [
   {
      id: '10000000-0000-4000-8000-000000000001',
      slug: 'todo',
      label_i18n: { en: 'To Do', vi: 'Cần làm' },
      color: '#64748b',
      default_order_index: 0,
      is_submit_column: false,
      is_terminal: false,
      is_active: true,
   },
   {
      id: '10000000-0000-4000-8000-000000000002',
      slug: 'in_progress',
      label_i18n: { en: 'In Progress', vi: 'Đang thực hiện' },
      color: '#2563eb',
      default_order_index: 1,
      is_submit_column: false,
      is_terminal: false,
      is_active: true,
   },
   {
      id: '10000000-0000-4000-8000-000000000003',
      slug: 'submitted',
      label_i18n: { en: 'Submitted', vi: 'Đã nộp' },
      color: '#7c3aed',
      default_order_index: 2,
      is_submit_column: true,
      is_terminal: false,
      is_active: true,
   },
   {
      id: '10000000-0000-4000-8000-000000000004',
      slug: 'revision',
      label_i18n: { en: 'Revision Needed', vi: 'Cần chỉnh sửa' },
      color: '#d97706',
      default_order_index: 3,
      is_submit_column: false,
      is_terminal: false,
      is_active: true,
   },
   {
      id: '10000000-0000-4000-8000-000000000005',
      slug: 'done',
      label_i18n: { en: 'Done', vi: 'Hoàn thành' },
      color: '#16a34a',
      default_order_index: 4,
      is_submit_column: false,
      is_terminal: true,
      is_active: true,
   },
] as const;

const toCsvJson = (value: unknown): string => `"${JSON.stringify(value).replace(/"/g, '""')}"`;

if (process.argv[1]?.endsWith('kanban-column.ts')) {
   const csvDir = 'src/assets/seeds';
   const csvFile = path.join(csvDir, 'kanban_column.csv');
   fs.mkdirSync(csvDir, { recursive: true });

   const stream = fs.createWriteStream(csvFile);
   stream.write(
      'id,slug,label_i18n,color,default_order_index,is_submit_column,is_terminal,is_active,created_at,updated_at\n',
   );

   for (const col of DEFAULT_KANBAN_COLUMNS) {
      stream.write(
         `${col.id},${col.slug},${toCsvJson(col.label_i18n)},${col.color},${col.default_order_index},${col.is_submit_column},${col.is_terminal},${col.is_active},2026-01-01T00:00:00Z,2026-01-01T00:00:00Z\n`,
      );
   }

   stream.end();
   stream.on('finish', () => {
      console.log(`Successfully generated ${csvFile} with ${DEFAULT_KANBAN_COLUMNS.length} rows.`);
   });
}
