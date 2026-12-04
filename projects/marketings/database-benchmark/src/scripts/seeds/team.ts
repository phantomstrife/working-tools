import * as crypto from 'crypto';
import * as fs from 'fs';
import * as path from 'path';

const NUM_ROWS = 20;
const CSV_DIR = 'src/assets/seeds';
const CSV_FILE = path.join(CSV_DIR, 'team.csv');

fs.mkdirSync(CSV_DIR, { recursive: true });

const stream = fs.createWriteStream(CSV_FILE);

// Omit search_text because PostgreSQL generates it automatically.
stream.write('id,name,slug,description,is_active,created_at,updated_at\n');

for (let i = 1; i <= NUM_ROWS; i++) {
   const id = crypto.randomUUID();
   const name = `Marketing Squad ${i}`;
   const slug = `marketing-squad-${i}`;
   const description = `"Performance, social, and brand campaign squad #${i}"`;
   const isActive = i % 10 !== 0;

   stream.write(
      `${id},${name},${slug},${description},${isActive},2026-01-01T00:00:00Z,2026-01-01T00:00:00Z\n`,
   );
}

stream.end();
stream.on('finish', () => {
   console.log(`Successfully generated ${CSV_FILE} with ${NUM_ROWS} rows.`);
});
