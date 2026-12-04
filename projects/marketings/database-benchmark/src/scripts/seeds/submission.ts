import * as fs from 'fs';
import * as path from 'path';
import { faker } from '@faker-js/faker';

import { supabase } from '../../lib/supabase';

const TARGET_RECORDS = 1000;
const CSV_DIR = 'src/assets/seeds';
const CSV_FILE = path.join(CSV_DIR, 'submission.csv');

const escapeCsv = (value: string): string => `"${value.replace(/"/g, '""')}"`;

async function generateSubmissionCsv() {
   const [{ data: assignments }, { data: options }] = await Promise.all([
      supabase.from('team_account').select('team_id, account_id, account!inner(role)').limit(10000),
      supabase.from('master_option').select('id, category').eq('is_active', true),
   ]);

   const memberAssignments = (assignments ?? []).filter((item) => {
      const account = item.account as unknown as { role: string };
      return account?.role === 'member';
   });

   const brands = (options ?? []).filter((o) => o.category === 'brand').map((o) => o.id);
   const memberRoles = (options ?? []).filter((o) => o.category === 'member_role').map((o) => o.id);
   const submitTypes = (options ?? []).filter((o) => o.category === 'submit_type').map((o) => o.id);
   const statuses = (options ?? []).filter((o) => o.category === 'submission_status').map((o) => o.id);

   if (!memberAssignments.length || !brands.length || !memberRoles.length || !submitTypes.length) {
      console.error('Missing prerequisites: ensure team_account and master_option are seeded first.');
      return;
   }

   fs.mkdirSync(CSV_DIR, { recursive: true });
   const stream = fs.createWriteStream(CSV_FILE);

   // Omit iso_year, week_number, and search_text because PostgreSQL generates them automatically.
   stream.write(
      'team_id,member_id,event_name,event_date,brand_id,member_role_id,submit_type_id,event_brief,status_id\n',
   );

   for (let i = 0; i < TARGET_RECORDS; i++) {
      const pair = faker.helpers.arrayElement(memberAssignments);
      const eventName = escapeCsv(faker.company.catchPhrase());
      const eventDate = faker.date.soon({ days: 90 }).toISOString().slice(0, 10);
      const brandId = faker.helpers.arrayElement(brands);
      const roleId = faker.helpers.arrayElement(memberRoles);
      const submitTypeId = faker.helpers.arrayElement(submitTypes);
      const brief = escapeCsv(faker.lorem.paragraph());
      const statusId = statuses.length ? faker.helpers.arrayElement(statuses) : '';

      stream.write(
         `${pair.team_id},${pair.account_id},${eventName},${eventDate},${brandId},${roleId},${submitTypeId},${brief},${statusId}\n`,
      );
   }

   stream.end();
   stream.on('finish', () => {
      console.log(`Successfully generated ${CSV_FILE} with ${TARGET_RECORDS} rows.`);
   });
}

void generateSubmissionCsv();
