-- 1. Drop the entire public schema, wiping all tables, types, and functions
DROP SCHEMA public CASCADE;

-- 2. Recreate a clean public schema
CREATE SCHEMA public;

-- 3. Grant schema access to standard roles
GRANT ALL ON SCHEMA public TO postgres, public, anon, authenticated, service_role;
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

-- 4. Automate permissions for new objects created in the public schema
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT EXECUTE ON ROUTINES TO anon, authenticated, service_role;

-- 5. Enable pgcrypto, pg_trgm, and btree_gin extensions for UUIDs, partial string matching, and composite GIN indexing
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE EXTENSION IF NOT EXISTS btree_gin;

-- 6. Create a trigger function to automatically update the updated_at timestamp on row updates
CREATE OR REPLACE FUNCTION public.trigger_set_timestamp()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$;

-- 7. Run after benchmarking is done to empty database
-- TRUNCATE TABLE
--     public.task_attachment,
--     public.task,
--     public.sticky_note,
--     public.submission,
--     public.kanban_transition,
--     public.team_kanban_column,
--     public.kanban_column,
--     public.master_option,
--     public.team_account,
--     public.team,
--     public.account
-- CASCADE;
