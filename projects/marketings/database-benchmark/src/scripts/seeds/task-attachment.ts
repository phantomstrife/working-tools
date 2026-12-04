import * as fs from 'fs';
import * as path from 'path';
import { faker } from '@faker-js/faker';

import { supabase } from '../../lib/supabase';

const TARGET_RECORDS = 1500;
const CSV_DIR = 'src/assets/seeds';
const CSV_FILE = path.join(CSV_DIR, 'task_attachment.csv');

async function generateTaskAttachmentCsv() {
   const { data: tasks } = await supabase.from('task').select('id, assignee_id').limit(5000);

   if (!tasks?.length) {
      console.error('Missing prerequisites: ensure task table is seeded first.');
      return;
   }

   fs.mkdirSync(CSV_DIR, { recursive: true });
   const stream = fs.createWriteStream(CSV_FILE);
   stream.write('task_id,uploaded_by,storage_provider,storage_key,file_name,mime_type,file_size,external_url\n');

   for (let i = 0; i < TARGET_RECORDS; i++) {
      const task = faker.helpers.arrayElement(tasks);
      const provider = faker.helpers.arrayElement(['supabase', 's3']);
      const fileName = `deliverable-${i + 1}.mp4`;
      const storageKey = `tasks/${task.id}/${fileName}`;
      const fileSize = faker.number.int({ min: 250_000, max: 25_000_000 });
      const externalUrl = `https://cdn.example.com/${storageKey}`;

      stream.write(
         `${task.id},${task.assignee_id},${provider},${storageKey},${fileName},video/mp4,${fileSize},${externalUrl}\n`,
      );
   }

   stream.end();
   stream.on('finish', () => {
      console.log(`Successfully generated ${CSV_FILE} with ${TARGET_RECORDS} rows.`);
   });
}

void generateTaskAttachmentCsv();
