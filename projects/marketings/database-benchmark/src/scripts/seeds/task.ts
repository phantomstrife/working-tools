import * as fs from 'fs';
import * as path from 'path';
import { faker } from '@faker-js/faker';

import { supabase } from '../../lib/supabase';

const TARGET_RECORDS = 3000;
const CSV_DIR = 'src/assets/seeds';
const CSV_FILE = path.join(CSV_DIR, 'task.csv');

const escapeCsv = (value: string): string => `"${value.replace(/"/g, '""')}"`;

async function generateTaskCsv() {
   const [{ data: stickyNotes }, { data: teamMembers }, { data: teamColumns }] = await Promise.all([
      supabase.from('sticky_note').select('id, team_id, created_by, deadline, air_date').limit(5000),
      supabase.from('team_account').select('team_id, account_id, account!inner(role)').limit(10000),
      supabase
         .from('team_kanban_column')
         .select('team_id, column_id, is_initial')
         .eq('is_active', true)
         .limit(5000),
   ]);

   const membersByTeam = new Map<string, string[]>();
   for (const row of teamMembers ?? []) {
      const account = row.account as unknown as { role: string };
      if (account?.role === 'member') {
         const current = membersByTeam.get(row.team_id) ?? [];
         current.push(row.account_id);
         membersByTeam.set(row.team_id, current);
      }
   }

   const initialColByTeam = new Map<string, string>();
   for (const col of teamColumns ?? []) {
      if (col.is_initial || !initialColByTeam.has(col.team_id)) {
         initialColByTeam.set(col.team_id, col.column_id);
      }
   }

   const eligibleNotes = (stickyNotes ?? []).filter(
      (n) => (membersByTeam.get(n.team_id)?.length ?? 0) > 0 && initialColByTeam.has(n.team_id),
   );

   if (!eligibleNotes.length) {
      console.error('Missing prerequisites: ensure sticky_note, member team_account, and team_kanban_column exist.');
      return;
   }

   fs.mkdirSync(CSV_DIR, { recursive: true });
   const stream = fs.createWriteStream(CSV_FILE);

   // Omit search_text because PostgreSQL generates it automatically.
   stream.write(
      'sticky_note_id,team_id,assignee_id,created_by,column_id,position,title,description,start_date,deadline,air_date,notes\n',
   );

   for (let i = 0; i < TARGET_RECORDS; i++) {
      const note = faker.helpers.arrayElement(eligibleNotes);
      const assigneeId = faker.helpers.arrayElement(membersByTeam.get(note.team_id)!);
      const columnId = initialColByTeam.get(note.team_id)!;
      const startDate = new Date().toISOString().slice(0, 10);
      const deadlineDate =
         note.deadline && note.deadline >= startDate
            ? note.deadline
            : faker.date.soon({ days: 21 }).toISOString().slice(0, 10);
      const airDate = note.air_date ?? deadlineDate;
      const title = escapeCsv(`Deliverable #${i + 1}: ${faker.commerce.productAdjective()} Asset`);
      const description = escapeCsv(faker.lorem.sentences(2));
      const notes = escapeCsv(faker.lorem.sentence());

      stream.write(
         `${note.id},${note.team_id},${assigneeId},${note.created_by},${columnId},${i},${title},${description},${startDate},${deadlineDate},${airDate},${notes}\n`,
      );
   }

   stream.end();
   stream.on('finish', () => {
      console.log(`Successfully generated ${CSV_FILE} with ${TARGET_RECORDS} rows.`);
   });
}

void generateTaskCsv();
