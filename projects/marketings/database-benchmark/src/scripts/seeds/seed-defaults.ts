import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';

import { DEFAULT_KANBAN_COLUMNS } from './kanban-column';
import { DEFAULT_KANBAN_TRANSITIONS } from './kanban-transition';
import { DEFAULT_MASTER_OPTIONS } from './master-option';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const serviceRoleKey = process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY || '';

async function seedDefaults() {
   if (!supabaseUrl || !serviceRoleKey) {
      console.error('Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY in .env');
      process.exit(1);
   }

   const supabase = createClient(supabaseUrl, serviceRoleKey, {
      auth: {
         autoRefreshToken: false,
         persistSession: false,
      },
   });

   console.log('1. Seeding default global kanban_column rows...');
   const colInsert = await supabase
      .from('kanban_column')
      .upsert([...DEFAULT_KANBAN_COLUMNS], { onConflict: 'slug', ignoreDuplicates: true });

   if (colInsert.error) {
      console.error('Failed to seed kanban_column:', colInsert.error.message);
      process.exit(1);
   }

   const { data: columns, error: colReadError } = await supabase.from('kanban_column').select('id, slug');
   if (colReadError || !columns?.length) {
      console.error('Failed to read kanban_column slugs:', colReadError?.message);
      process.exit(1);
   }

   const colIdBySlug = new Map(columns.map((c) => [c.slug, c.id]));

   console.log('2. Seeding default global kanban_transition rules...');
   const { data: existingGlobalTransitions } = await supabase
      .from('kanban_transition')
      .select('from_column_id, to_column_id')
      .is('team_id', null);

   const existingPairs = new Set(
      (existingGlobalTransitions ?? []).map((row) => `${row.from_column_id}:${row.to_column_id}`),
   );

   const transitionsToInsert = DEFAULT_KANBAN_TRANSITIONS.map((rule) => {
      const fromColumnId = colIdBySlug.get(rule.fromSlug)!;
      const toColumnId = colIdBySlug.get(rule.toSlug)!;

      return {
         id: rule.id,
         team_id: null,
         from_column_id: fromColumnId,
         to_column_id: toColumnId,
         allowed_roles: [...rule.allowed_roles],
         required_fields: [...rule.required_fields],
         popup_prompt_i18n: rule.popup_prompt_i18n,
         is_active: rule.is_active,
      };
   }).filter((row) => !existingPairs.has(`${row.from_column_id}:${row.to_column_id}`));

   if (transitionsToInsert.length > 0) {
      const transInsert = await supabase.from('kanban_transition').insert(transitionsToInsert);
      if (transInsert.error) {
         console.error('Failed to seed kanban_transition:', transInsert.error.message);
         process.exit(1);
      }
   }

   console.log('3. Seeding default master_option rows...');
   const optInsert = await supabase
      .from('master_option')
      .upsert([...DEFAULT_MASTER_OPTIONS], { onConflict: 'category,code', ignoreDuplicates: true });

   if (optInsert.error) {
      console.error('Failed to seed master_option:', optInsert.error.message);
      process.exit(1);
   }

   console.log('Successfully seeded all default workflow configurations.');
}

void seedDefaults();
