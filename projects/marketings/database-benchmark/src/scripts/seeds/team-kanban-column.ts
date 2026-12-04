import * as fs from 'fs';
import * as path from 'path';

import { supabase } from '../../lib/supabase';

const CSV_DIR = 'src/assets/seeds';
const CSV_FILE = path.join(CSV_DIR, 'team_kanban_column.csv');

async function generateTeamKanbanColumnCsv() {
   const [{ data: teams }, { data: columns }] = await Promise.all([
      supabase.from('team').select('id').eq('is_active', true).limit(1000),
      supabase
         .from('kanban_column')
         .select('id, slug, default_order_index')
         .eq('is_active', true)
         .order('default_order_index', { ascending: true }),
   ]);

   if (!teams?.length || !columns?.length) {
      console.error('Missing prerequisites: ensure team and kanban_column tables are seeded first.');
      return;
   }

   fs.mkdirSync(CSV_DIR, { recursive: true });
   const stream = fs.createWriteStream(CSV_FILE);
   stream.write('team_id,column_id,order_index,is_initial,is_active,created_at\n');

   let count = 0;
   for (const team of teams) {
      columns.forEach((col, index) => {
         const isInitial = index === 0;
         stream.write(`${team.id},${col.id},${index},${isInitial},true,2026-01-01T00:00:00Z\n`);
         count++;
      });
   }

   stream.end();
   stream.on('finish', () => {
      console.log(`Successfully generated ${CSV_FILE} with ${count} rows.`);
   });
}

void generateTeamKanbanColumnCsv();
