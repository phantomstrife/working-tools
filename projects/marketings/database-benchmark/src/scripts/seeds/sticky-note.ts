import * as fs from 'fs';
import * as path from 'path';
import { faker } from '@faker-js/faker';

import { supabase } from '../../lib/supabase';

const TARGET_RECORDS = 1500;
const CSV_DIR = 'src/assets/seeds';
const CSV_FILE = path.join(CSV_DIR, 'sticky_note.csv');

const escapeCsv = (value: string): string => `"${value.replace(/"/g, '""')}"`;

async function generateStickyNoteCsv() {
   const [{ data: submissions }, { data: leaders }, { data: options }] = await Promise.all([
      supabase.from('submission').select('id, team_id, event_date').limit(5000),
      supabase.from('team_account').select('team_id, account_id, account!inner(role)').limit(5000),
      supabase.from('master_option').select('id, category').eq('is_active', true),
   ]);

   const leadersByTeam = new Map<string, string[]>();
   for (const row of leaders ?? []) {
      const account = row.account as unknown as { role: string };
      if (account?.role === 'leader') {
         const current = leadersByTeam.get(row.team_id) ?? [];
         current.push(row.account_id);
         leadersByTeam.set(row.team_id, current);
      }
   }

   const eligibleSubmissions = (submissions ?? []).filter((s) => (leadersByTeam.get(s.team_id)?.length ?? 0) > 0);
   const formats = (options ?? []).filter((o) => o.category === 'content_format').map((o) => o.id);
   const statuses = (options ?? []).filter((o) => o.category === 'sticky_note_status').map((o) => o.id);

   if (!eligibleSubmissions.length) {
      console.error('Missing prerequisites: ensure submission and leader team_account rows exist.');
      return;
   }

   fs.mkdirSync(CSV_DIR, { recursive: true });
   const stream = fs.createWriteStream(CSV_FILE);

   // Omit search_text because PostgreSQL generates it automatically.
   stream.write(
      'submission_id,team_id,created_by,title,content,content_format_id,content_direction_ref,input_date,output_requirement,deadline,status_id,is_checked,air_date,notes\n',
   );

   for (let i = 0; i < TARGET_RECORDS; i++) {
      const sub = faker.helpers.arrayElement(eligibleSubmissions);
      const createdBy = faker.helpers.arrayElement(leadersByTeam.get(sub.team_id)!);
      const title = escapeCsv(`Angle: ${faker.commerce.productName()}`);
      const content = escapeCsv(faker.lorem.sentences(2));
      const formatId = formats.length ? faker.helpers.arrayElement(formats) : '';
      const directionRef = faker.internet.url();
      const inputDate = faker.date.recent({ days: 10 }).toISOString().slice(0, 10);
      const outputReq = escapeCsv('1080x1920 MP4 + PNG cover');
      const deadline = sub.event_date;
      const statusId = statuses.length ? faker.helpers.arrayElement(statuses) : '';
      const isChecked = faker.datatype.boolean(0.5);
      const airDate = sub.event_date;
      const notes = escapeCsv(faker.lorem.sentence());

      stream.write(
         `${sub.id},${sub.team_id},${createdBy},${title},${content},${formatId},${directionRef},${inputDate},${outputReq},${deadline},${statusId},${isChecked},${airDate},${notes}\n`,
      );
   }

   stream.end();
   stream.on('finish', () => {
      console.log(`Successfully generated ${CSV_FILE} with ${TARGET_RECORDS} rows.`);
   });
}

void generateStickyNoteCsv();
