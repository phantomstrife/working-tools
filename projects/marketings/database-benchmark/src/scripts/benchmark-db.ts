import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabase = createClient(supabaseUrl, supabaseKey);

const RUNS = 5;

const TABLE_CONFIGS = {
   account: {
      filterKind: 'search_text' as const,
      searchTerm: 'admin',
      selectColumns: 'id, email, full_name, role, is_active, created_at',
   },
   team: {
      filterKind: 'search_text' as const,
      searchTerm: 'squad',
      selectColumns: 'id, name, slug, is_active, created_at',
   },
   team_account: {
      filterKind: 'none' as const,
      searchTerm: '',
      selectColumns: 'id, team_id, account_id, assigned_at',
   },
   master_option: {
      filterKind: 'search_text' as const,
      searchTerm: 'brand',
      selectColumns: 'id, category, code, label_i18n, order_index, is_active, created_at',
   },
   kanban_column: {
      filterKind: 'search_text' as const,
      searchTerm: 'submit',
      selectColumns: 'id, slug, label_i18n, default_order_index, is_submit_column, is_terminal, created_at',
   },
   team_kanban_column: {
      filterKind: 'none' as const,
      searchTerm: '',
      selectColumns: 'id, team_id, column_id, order_index, is_initial, is_active, created_at',
   },
   kanban_transition: {
      filterKind: 'none' as const,
      searchTerm: '',
      selectColumns: 'id, team_id, from_column_id, to_column_id, allowed_roles, required_fields, created_at',
   },
   submission: {
      filterKind: 'search_text' as const,
      searchTerm: 'launch',
      selectColumns: 'id, team_id, member_id, event_name, event_date, iso_year, week_number, created_at',
   },
   sticky_note: {
      filterKind: 'search_text' as const,
      searchTerm: 'video',
      selectColumns: 'id, submission_id, team_id, created_by, title, deadline, air_date, is_checked, created_at',
   },
   task: {
      filterKind: 'search_text' as const,
      searchTerm: 'design',
      selectColumns: 'id, sticky_note_id, team_id, assignee_id, column_id, title, start_date, deadline, created_at',
   },
   task_attachment: {
      filterKind: 'none' as const,
      searchTerm: '',
      selectColumns: 'id, task_id, uploaded_by, storage_provider, file_name, created_at',
   },
};

type TableName = keyof typeof TABLE_CONFIGS;

async function runBenchmark(tableName: TableName) {
   const config = TABLE_CONFIGS[tableName];

   if (!config) {
      console.error(`Error: No benchmark configuration found for table '${tableName}'.`);
      return;
   }

   console.log(`\nRunning Benchmark on [${tableName}] (${RUNS} queries)...\n`);
   const times: number[] = [];
   const orderColumn = tableName === 'team_account' ? 'assigned_at' : 'created_at';

   for (let i = 1; i <= RUNS; i++) {
      const start = performance.now();

      let query = supabase
         .from(tableName)
         .select(config.selectColumns, { count: 'estimated' })
         .order(orderColumn, { ascending: false })
         .range(0, 19);

      if (config.filterKind === 'search_text' && config.searchTerm) {
         query = query.ilike('search_text', `%${config.searchTerm}%`);
      }

      const { count, error } = await query;
      const end = performance.now();

      if (error) {
         console.error(`Query failed on ${tableName}:`, error.message);
         return;
      }

      const duration = end - start;
      times.push(duration);
      console.log(`Run ${i}: ${duration.toFixed(2)}ms (Found ${count ?? 0} matches)`);
   }

   const avg = times.reduce((a, b) => a + b, 0) / times.length;
   console.log(`\n[${tableName}] Average: ${avg.toFixed(2)}ms\n`);
}

const targetTable = process.argv[2] as TableName | undefined;

if (targetTable) {
   void runBenchmark(targetTable);
} else {
   (async () => {
      for (const table of Object.keys(TABLE_CONFIGS) as TableName[]) {
         await runBenchmark(table);
      }
   })();
}
