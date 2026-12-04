import * as fs from 'fs';
import * as path from 'path';
import { faker } from '@faker-js/faker';

import { supabase } from '../../lib/supabase';

const CSV_DIR = 'src/assets/seeds';
const CSV_FILE = path.join(CSV_DIR, 'team_account.csv');

async function generateTeamAccountCsv() {
   const [{ data: teams }, { data: accounts }] = await Promise.all([
      supabase.from('team').select('id').eq('is_active', true).limit(1000),
      supabase.from('account').select('id').in('role', ['leader', 'member']).limit(5000),
   ]);

   if (!teams?.length || !accounts?.length) {
      console.error('Missing prerequisites: ensure team and account tables are seeded first.');
      return;
   }

   fs.mkdirSync(CSV_DIR, { recursive: true });
   const stream = fs.createWriteStream(CSV_FILE);
   stream.write('team_id,account_id,assigned_at\n');

   const seen = new Set<string>();
   let count = 0;

   for (const team of teams) {
      const picked = faker.helpers.arrayElements(accounts, Math.min(8, accounts.length));
      for (const acc of picked) {
         const key = `${team.id}:${acc.id}`;
         if (seen.has(key)) {
            continue;
         }
         seen.add(key);
         stream.write(`${team.id},${acc.id},${faker.date.recent({ days: 30 }).toISOString()}\n`);
         count++;
      }
   }

   stream.end();
   stream.on('finish', () => {
      console.log(`Successfully generated ${CSV_FILE} with ${count} rows.`);
   });
}

void generateTeamAccountCsv();
