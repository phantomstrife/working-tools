import * as fs from 'fs';
import * as path from 'path';

import { DEFAULT_KANBAN_COLUMNS } from './kanban-column';

export const DEFAULT_KANBAN_TRANSITIONS = [
   {
      id: '20000000-0000-4000-8000-000000000001',
      fromSlug: 'todo',
      toSlug: 'in_progress',
      allowed_roles: ['member', 'leader', 'super_admin'] as const,
      required_fields: [] as const,
      popup_prompt_i18n: null,
      is_active: true,
   },
   {
      id: '20000000-0000-4000-8000-000000000002',
      fromSlug: 'in_progress',
      toSlug: 'submitted',
      allowed_roles: ['member', 'leader', 'super_admin'] as const,
      required_fields: ['attachment'] as const,
      popup_prompt_i18n: {
         en: 'Please upload at least one deliverable attachment before submitting.',
         vi: 'Vui lòng tải lên ít nhất một tệp đính kèm trước khi nộp bài.',
      },
      is_active: true,
   },
   {
      id: '20000000-0000-4000-8000-000000000003',
      fromSlug: 'submitted',
      toSlug: 'revision',
      allowed_roles: ['leader', 'super_admin'] as const,
      required_fields: ['notes'] as const,
      popup_prompt_i18n: {
         en: 'Please enter revision notes explaining what needs to be updated.',
         vi: 'Vui lòng nhập ghi chú phản hồi những nội dung cần chỉnh sửa.',
      },
      is_active: true,
   },
   {
      id: '20000000-0000-4000-8000-000000000004',
      fromSlug: 'revision',
      toSlug: 'submitted',
      allowed_roles: ['member', 'leader', 'super_admin'] as const,
      required_fields: ['attachment'] as const,
      popup_prompt_i18n: {
         en: 'Please verify your updated deliverable attachment before resubmitting.',
         vi: 'Vui lòng kiểm tra tệp kết quả đã cập nhật trước khi nộp lại.',
      },
      is_active: true,
   },
   {
      id: '20000000-0000-4000-8000-000000000005',
      fromSlug: 'submitted',
      toSlug: 'done',
      allowed_roles: ['leader', 'super_admin'] as const,
      required_fields: [] as const,
      popup_prompt_i18n: null,
      is_active: true,
   },
] as const;

const toCsvJson = (value: unknown): string => `"${JSON.stringify(value).replace(/"/g, '""')}"`;
const toCsvPgArray = (items: readonly string[]): string => `"{${items.join(',')}}"`;

if (process.argv[1]?.endsWith('kanban-transition.ts')) {
   const columnIdBySlug = new Map<string, string>(DEFAULT_KANBAN_COLUMNS.map((col) => [col.slug, col.id]));
   const csvDir = 'src/assets/seeds';
   const csvFile = path.join(csvDir, 'kanban_transition.csv');
   fs.mkdirSync(csvDir, { recursive: true });

   const stream = fs.createWriteStream(csvFile);
   stream.write(
      'id,team_id,from_column_id,to_column_id,allowed_roles,required_fields,popup_prompt_i18n,is_active,created_at\n',
   );

   for (const rule of DEFAULT_KANBAN_TRANSITIONS) {
      const fromId = columnIdBySlug.get(rule.fromSlug)!;
      const toId = columnIdBySlug.get(rule.toSlug)!;
      const promptCsv = rule.popup_prompt_i18n ? toCsvJson(rule.popup_prompt_i18n) : '';

      stream.write(
         `${rule.id},,${fromId},${toId},${toCsvPgArray(rule.allowed_roles)},${toCsvJson(rule.required_fields)},${promptCsv},${rule.is_active},2026-01-01T00:00:00Z\n`,
      );
   }

   stream.end();
   stream.on('finish', () => {
      console.log(`Successfully generated ${csvFile} with ${DEFAULT_KANBAN_TRANSITIONS.length} rows.`);
   });
}
