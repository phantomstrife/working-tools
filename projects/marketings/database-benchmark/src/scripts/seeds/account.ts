import * as crypto from 'crypto';
import * as fs from 'fs';
import * as path from 'path';

const NUM_ROWS = 100;
const ROLES = ['super_admin', 'leader', 'member'] as const;
const CSV_DIR = 'src/assets/seeds';
const CSV_FILE = path.join(CSV_DIR, 'account.csv');

fs.mkdirSync(CSV_DIR, { recursive: true });

const stream = fs.createWriteStream(CSV_FILE);

// Omit search_text because PostgreSQL generates it automatically.
stream.write('id,email,full_name,role,avatar_url,is_active,created_at,updated_at\n');

for (let i = 1; i <= NUM_ROWS; i++) {
   const id = crypto.randomUUID();
   const role = i === 1 ? ROLES[0] : i <= 15 ? ROLES[1] : ROLES[2];
   const email = `user${i}_${crypto.randomBytes(3).toString('hex')}@example.com`;
   const fullName = `Marketing User ${i}`;
   const avatarUrl = `https://example.com/avatars/user-${i}.png`;

   stream.write(
      `${id},${email},${fullName},${role},${avatarUrl},true,2026-01-01T00:00:00Z,2026-01-01T00:00:00Z\n`,
   );
}

stream.end();
stream.on('finish', () => {
   console.log(`Successfully generated ${CSV_FILE} with ${NUM_ROWS} rows.`);
});
