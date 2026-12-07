-- Incremental Live Migration: Dynamic Workspace Roles, Free-Text Submissions, Jira Task Fields & Comments
-- Run this idempotent SQL script in the Supabase SQL Editor on your existing database.

-- ============================================================================
-- 1. DYNAMIC WORKSPACE ROLES (public.workspace_role + account.role_code)
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.workspace_role (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    code TEXT NOT NULL UNIQUE,
    label_i18n JSONB NOT NULL,
    description TEXT,
    color TEXT NOT NULL DEFAULT '#64748b',
    base_role public.account_role NOT NULL DEFAULT 'member',
    can_view_team_tasks BOOLEAN NOT NULL DEFAULT false,
    can_manage_team_tasks BOOLEAN NOT NULL DEFAULT false,
    can_access_sticky_notes BOOLEAN NOT NULL DEFAULT false,
    can_manage_workflow BOOLEAN NOT NULL DEFAULT false,
    is_system BOOLEAN NOT NULL DEFAULT false,
    is_active BOOLEAN NOT NULL DEFAULT true,
    order_index INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT chk_workspace_role_code CHECK (code ~ '^[a-z][a-z0-9_]*$')
);

-- Seed system super_admin + customizable default leader & member roles
INSERT INTO public.workspace_role (
    code, label_i18n, description, color, base_role,
    can_view_team_tasks, can_manage_team_tasks, can_access_sticky_notes, can_manage_workflow,
    is_system, is_active, order_index
)
VALUES
    (
        'super_admin',
        '{"en": "Super Admin", "vi": "Quản trị tối cao"}'::jsonb,
        'Fixed system administrator with unrestricted access across all teams and configurations.',
        '#171717',
        'super_admin',
        true, true, true, true,
        true, true, 0
    ),
    (
        'leader',
        '{"en": "Team Leader", "vi": "Trưởng nhóm"}'::jsonb,
        'Manages assigned teams, brainstorms sticky notes, assigns tasks, and configures team workflows.',
        '#0036e5',
        'leader',
        true, true, true, true,
        false, true, 1
    ),
    (
        'member',
        '{"en": "Member", "vi": "Thành viên"}'::jsonb,
        'Submits work briefs and executes assigned tasks along permitted Kanban transitions.',
        '#0d9488',
        'member',
        false, false, false, false,
        false, true, 2
    )
ON CONFLICT (code) DO NOTHING;

-- Prevent deleting or altering system super_admin role
CREATE OR REPLACE FUNCTION public.protect_system_workspace_role()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    IF TG_OP = 'DELETE' THEN
        IF OLD.is_system THEN
            RAISE EXCEPTION 'SYSTEM_ROLE_PROTECTED';
        END IF;
        RETURN OLD;
    END IF;

    IF OLD.is_system THEN
        IF NEW.code IS DISTINCT FROM OLD.code
           OR NEW.base_role IS DISTINCT FROM OLD.base_role
           OR NEW.is_system IS DISTINCT FROM OLD.is_system
           OR NEW.is_active = false
        THEN
            RAISE EXCEPTION 'SYSTEM_ROLE_PROTECTED';
        END IF;
    END IF;

    IF NOT OLD.is_system AND NEW.base_role = 'super_admin'::public.account_role THEN
        RAISE EXCEPTION 'CUSTOM_SUPER_ADMIN_ROLE_FORBIDDEN';
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS set_timestamp_workspace_role ON public.workspace_role;
CREATE TRIGGER set_timestamp_workspace_role
    BEFORE UPDATE ON public.workspace_role
    FOR EACH ROW
    EXECUTE FUNCTION public.trigger_set_timestamp();

DROP TRIGGER IF EXISTS protect_system_workspace_role_trigger ON public.workspace_role;
CREATE TRIGGER protect_system_workspace_role_trigger
    BEFORE UPDATE OR DELETE ON public.workspace_role
    FOR EACH ROW
    EXECUTE FUNCTION public.protect_system_workspace_role();

ALTER TABLE public.workspace_role ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "super_admin can manage all workspace_role" ON public.workspace_role;
CREATE POLICY "super_admin can manage all workspace_role" ON public.workspace_role
    FOR ALL TO authenticated
    USING (public.is_super_admin())
    WITH CHECK (public.is_super_admin());

DROP POLICY IF EXISTS "Authenticated users can view active workspace_role" ON public.workspace_role;
CREATE POLICY "Authenticated users can view active workspace_role" ON public.workspace_role
    FOR SELECT TO authenticated
    USING (is_active = true);

CREATE INDEX IF NOT EXISTS idx_workspace_role_active_order
    ON public.workspace_role (is_active, order_index ASC, created_at ASC);

-- Add dynamic role_code to public.account and backfill existing records
ALTER TABLE public.account
    ADD COLUMN IF NOT EXISTS role_code TEXT NOT NULL DEFAULT 'member';

UPDATE public.account
SET role_code = role::TEXT
WHERE role_code IS DISTINCT FROM role::TEXT
  AND role_code IN ('super_admin', 'leader', 'member');

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'account_role_code_fkey'
    ) THEN
        ALTER TABLE public.account
            ADD CONSTRAINT account_role_code_fkey
            FOREIGN KEY (role_code) REFERENCES public.workspace_role(code)
            ON UPDATE CASCADE ON DELETE RESTRICT;
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_account_role_code
    ON public.account (role_code, is_active);

-- Keep account.role (base tier) and account.role_code synchronized
CREATE OR REPLACE FUNCTION public.sync_account_role_from_code()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_base_role public.account_role;
BEGIN
    IF TG_OP = 'UPDATE' AND NEW.role IS DISTINCT FROM OLD.role AND NEW.role_code IS NOT DISTINCT FROM OLD.role_code THEN
        NEW.role_code := NEW.role::TEXT;
    END IF;

    IF NEW.role_code IS NULL OR TRIM(NEW.role_code) = '' THEN
        NEW.role_code := COALESCE(NEW.role::TEXT, 'member');
    END IF;

    SELECT wr.base_role
    INTO v_base_role
    FROM public.workspace_role wr
    WHERE wr.code = NEW.role_code;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'INVALID_WORKSPACE_ROLE_CODE';
    END IF;

    NEW.role := v_base_role;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS sync_account_role_from_code_trigger ON public.account;
CREATE TRIGGER sync_account_role_from_code_trigger
    BEFORE INSERT OR UPDATE OF role, role_code ON public.account
    FOR EACH ROW
    EXECUTE FUNCTION public.sync_account_role_from_code();

-- Update auth metadata sync & signup trigger to support role_code
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_full_name TEXT;
    v_avatar_url TEXT;
    v_requested_code TEXT;
    v_resolved_code TEXT := 'member';
    v_base_role public.account_role := 'member';
BEGIN
    v_full_name := COALESCE(
        NULLIF(TRIM(NEW.raw_user_meta_data ->> 'full_name'), ''),
        NULLIF(SPLIT_PART(COALESCE(NEW.email, ''), '@', 1), ''),
        'User'
    );

    v_avatar_url := NULLIF(TRIM(NEW.raw_user_meta_data ->> 'avatar_url'), '');
    v_requested_code := COALESCE(
        NULLIF(TRIM(NEW.raw_user_meta_data ->> 'role_code'), ''),
        NULLIF(TRIM(NEW.raw_user_meta_data ->> 'role'), ''),
        'member'
    );

    SELECT wr.code, wr.base_role
    INTO v_resolved_code, v_base_role
    FROM public.workspace_role wr
    WHERE wr.code = v_requested_code
      AND wr.is_active = true
    LIMIT 1;

    IF NOT FOUND THEN
        v_resolved_code := 'member';
        v_base_role := 'member';
    END IF;

    INSERT INTO public.account (id, email, full_name, role, role_code, avatar_url)
    VALUES (NEW.id, NEW.email, v_full_name, v_base_role, v_resolved_code, v_avatar_url)
    ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email;

    RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.sync_account_metadata_to_auth()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    UPDATE auth.users
    SET raw_app_meta_data =
        COALESCE(raw_app_meta_data, '{}'::jsonb) ||
        jsonb_build_object(
            'role', NEW.role,
            'role_code', NEW.role_code,
            'is_active', NEW.is_active
        )
    WHERE id = NEW.id;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_account_metadata_changed ON public.account;
CREATE TRIGGER on_account_metadata_changed
    AFTER INSERT OR UPDATE OF role, role_code, is_active ON public.account
    FOR EACH ROW
    EXECUTE PROCEDURE public.sync_account_metadata_to_auth();

-- Dynamic role capability helper functions (SECURITY DEFINER to avoid RLS recursion)
CREATE OR REPLACE FUNCTION public.get_my_role_code()
RETURNS TEXT
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
    SELECT role_code
    FROM public.account
    WHERE id = auth.uid()
      AND is_active = true;
$$;

CREATE OR REPLACE FUNCTION public.can_view_team_tasks()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.account a
        JOIN public.workspace_role wr ON wr.code = a.role_code
        WHERE a.id = auth.uid()
          AND a.is_active = true
          AND wr.is_active = true
          AND (wr.code = 'super_admin' OR wr.can_view_team_tasks = true)
    );
$$;

CREATE OR REPLACE FUNCTION public.can_manage_team_tasks()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.account a
        JOIN public.workspace_role wr ON wr.code = a.role_code
        WHERE a.id = auth.uid()
          AND a.is_active = true
          AND wr.is_active = true
          AND (wr.code = 'super_admin' OR wr.can_manage_team_tasks = true)
    );
$$;

CREATE OR REPLACE FUNCTION public.can_access_sticky_notes()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.account a
        JOIN public.workspace_role wr ON wr.code = a.role_code
        WHERE a.id = auth.uid()
          AND a.is_active = true
          AND wr.is_active = true
          AND (wr.code = 'super_admin' OR wr.can_access_sticky_notes = true)
    );
$$;

CREATE OR REPLACE FUNCTION public.can_manage_workflow()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.account a
        JOIN public.workspace_role wr ON wr.code = a.role_code
        WHERE a.id = auth.uid()
          AND a.is_active = true
          AND wr.is_active = true
          AND (wr.code = 'super_admin' OR wr.can_manage_workflow = true)
    );
$$;

-- Protect role_code as well as role on account self-update
CREATE OR REPLACE FUNCTION public.enforce_account_update_rules()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    IF COALESCE(auth.role(), '') = 'service_role'
       OR (auth.uid() IS NULL AND current_user IN ('postgres', 'supabase_admin', 'supabase_auth_admin'))
       OR public.is_super_admin()
    THEN
        RETURN NEW;
    END IF;

    IF NEW.id IS DISTINCT FROM OLD.id
       OR NEW.email IS DISTINCT FROM OLD.email
       OR NEW.role IS DISTINCT FROM OLD.role
       OR NEW.role_code IS DISTINCT FROM OLD.role_code
       OR NEW.is_active IS DISTINCT FROM OLD.is_active
       OR NEW.created_at IS DISTINCT FROM OLD.created_at
    THEN
        RAISE EXCEPTION 'ACCOUNT_PRIVILEGED_FIELD_FORBIDDEN';
    END IF;

    RETURN NEW;
END;
$$;

-- Convert kanban_transition.allowed_roles to TEXT[] for dynamic role codes
DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name = 'kanban_transition'
          AND column_name = 'allowed_roles'
          AND udt_name = '_account_role'
    ) THEN
        ALTER TABLE public.kanban_transition ALTER COLUMN allowed_roles DROP DEFAULT;
        ALTER TABLE public.kanban_transition
            ALTER COLUMN allowed_roles TYPE TEXT[] USING allowed_roles::TEXT[];
        ALTER TABLE public.kanban_transition
            ALTER COLUMN allowed_roles SET DEFAULT ARRAY['leader', 'super_admin']::TEXT[];
    END IF;
END $$;

DROP FUNCTION IF EXISTS public.can_transition_task(UUID, UUID, UUID, public.account_role);
CREATE OR REPLACE FUNCTION public.can_transition_task(
    p_team_id UUID,
    p_from_col UUID,
    p_to_col UUID,
    p_role_code TEXT
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
DECLARE
    v_rule_active BOOLEAN;
    v_allowed_roles TEXT[];
BEGIN
    IF p_role_code = 'super_admin' THEN
        RETURN true;
    END IF;

    IF p_role_code IS NULL OR p_from_col IS NULL OR p_to_col IS NULL OR p_from_col = p_to_col THEN
        RETURN false;
    END IF;

    IF NOT EXISTS (
        SELECT 1
        FROM public.team_kanban_column tkc
        JOIN public.kanban_column kc ON kc.id = tkc.column_id
        WHERE tkc.team_id = p_team_id
          AND tkc.column_id = p_to_col
          AND tkc.is_active = true
          AND kc.is_active = true
    ) THEN
        RETURN false;
    END IF;

    SELECT kt.is_active, kt.allowed_roles
    INTO v_rule_active, v_allowed_roles
    FROM public.kanban_transition kt
    WHERE kt.from_column_id = p_from_col
      AND kt.to_column_id = p_to_col
      AND (kt.team_id = p_team_id OR kt.team_id IS NULL)
    ORDER BY (kt.team_id IS NOT NULL) DESC
    LIMIT 1;

    IF NOT FOUND OR NOT v_rule_active THEN
        RETURN false;
    END IF;

    RETURN p_role_code = ANY(v_allowed_roles);
END;
$$;

-- Update capability-driven RLS on account, team_kanban_column, kanban_transition, sticky_note
DROP POLICY IF EXISTS "Leaders can view shared team accounts" ON public.account;
CREATE POLICY "Leaders can view shared team accounts" ON public.account
    FOR SELECT TO authenticated
    USING (
        public.shares_team_with_me(id)
    );

DROP POLICY IF EXISTS "Leaders can manage assigned team_kanban_column" ON public.team_kanban_column;
CREATE POLICY "Leaders can manage assigned team_kanban_column" ON public.team_kanban_column
    FOR ALL TO authenticated
    USING (
        public.can_manage_workflow()
        AND public.is_assigned_to_team(team_id)
    )
    WITH CHECK (
        public.can_manage_workflow()
        AND public.is_assigned_to_team(team_id)
    );

DROP POLICY IF EXISTS "Leaders can manage team kanban_transition" ON public.kanban_transition;
CREATE POLICY "Leaders can manage team kanban_transition" ON public.kanban_transition
    FOR ALL TO authenticated
    USING (
        public.can_manage_workflow()
        AND team_id IS NOT NULL
        AND public.is_assigned_to_team(team_id)
    )
    WITH CHECK (
        public.can_manage_workflow()
        AND team_id IS NOT NULL
        AND public.is_assigned_to_team(team_id)
    );

DROP POLICY IF EXISTS "Leaders can manage team sticky_note" ON public.sticky_note;
CREATE POLICY "Leaders can manage team sticky_note" ON public.sticky_note
    FOR ALL TO authenticated
    USING (
        public.can_access_sticky_notes()
        AND public.is_assigned_to_team(team_id)
    )
    WITH CHECK (
        public.can_access_sticky_notes()
        AND public.is_assigned_to_team(team_id)
        AND (public.is_super_admin() OR submission_id IS NOT NULL)
    );

-- ============================================================================
-- 2. FREE-TEXT SUBMISSION FIELDS (brand_name, member_role_name, submit_type_name)
-- ============================================================================

ALTER TABLE public.submission
    ADD COLUMN IF NOT EXISTS brand_name TEXT NOT NULL DEFAULT '',
    ADD COLUMN IF NOT EXISTS member_role_name TEXT NOT NULL DEFAULT '',
    ADD COLUMN IF NOT EXISTS submit_type_name TEXT NOT NULL DEFAULT '';

-- Backfill existing submissions from master_option before relaxing FKs
UPDATE public.submission s
SET
    brand_name = CASE
        WHEN TRIM(s.brand_name) = '' AND s.brand_id IS NOT NULL THEN COALESCE(
            (SELECT COALESCE(mo.label_i18n ->> 'vi', mo.label_i18n ->> 'en', mo.code) FROM public.master_option mo WHERE mo.id = s.brand_id),
            ''
        )
        ELSE s.brand_name
    END,
    member_role_name = CASE
        WHEN TRIM(s.member_role_name) = '' AND s.member_role_id IS NOT NULL THEN COALESCE(
            (SELECT COALESCE(mo.label_i18n ->> 'vi', mo.label_i18n ->> 'en', mo.code) FROM public.master_option mo WHERE mo.id = s.member_role_id),
            ''
        )
        ELSE s.member_role_name
    END,
    submit_type_name = CASE
        WHEN TRIM(s.submit_type_name) = '' AND s.submit_type_id IS NOT NULL THEN COALESCE(
            (SELECT COALESCE(mo.label_i18n ->> 'vi', mo.label_i18n ->> 'en', mo.code) FROM public.master_option mo WHERE mo.id = s.submit_type_id),
            ''
        )
        ELSE s.submit_type_name
    END;

ALTER TABLE public.submission
    ALTER COLUMN brand_id DROP NOT NULL,
    ALTER COLUMN member_role_id DROP NOT NULL,
    ALTER COLUMN submit_type_id DROP NOT NULL;

DROP INDEX IF EXISTS idx_submission_team_search_trgm;
ALTER TABLE public.submission DROP COLUMN IF EXISTS search_text;
ALTER TABLE public.submission
    ADD COLUMN search_text TEXT GENERATED ALWAYS AS (
        COALESCE(event_name, '') || ' ' ||
        COALESCE(event_brief, '') || ' ' ||
        COALESCE(brand_name, '') || ' ' ||
        COALESCE(member_role_name, '') || ' ' ||
        COALESCE(submit_type_name, '')
    ) STORED;

CREATE INDEX IF NOT EXISTS idx_submission_team_search_trgm
    ON public.submission USING GIN (team_id, search_text gin_trgm_ops);

-- ============================================================================
-- 3. JIRA-GRADE TASK FIELDS (task_key, priority, task_type, labels, reviewer, checklist, estimate)
-- ============================================================================

DO $$
BEGIN
    CREATE TYPE public.task_priority AS ENUM ('low', 'medium', 'high', 'urgent');
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
    CREATE TYPE public.task_type AS ENUM ('task', 'content', 'design', 'video', 'review', 'bug');
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

ALTER TABLE public.task
    ADD COLUMN IF NOT EXISTS task_number INT NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS task_key TEXT NOT NULL DEFAULT '',
    ADD COLUMN IF NOT EXISTS priority public.task_priority NOT NULL DEFAULT 'medium',
    ADD COLUMN IF NOT EXISTS task_type public.task_type NOT NULL DEFAULT 'task',
    ADD COLUMN IF NOT EXISTS labels TEXT[] NOT NULL DEFAULT '{}'::TEXT[],
    ADD COLUMN IF NOT EXISTS reviewer_id UUID NULL REFERENCES public.account(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS estimated_hours NUMERIC(6, 2) NULL,
    ADD COLUMN IF NOT EXISTS checklist JSONB NOT NULL DEFAULT '[]'::jsonb;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'chk_task_estimated_hours'
    ) THEN
        ALTER TABLE public.task
            ADD CONSTRAINT chk_task_estimated_hours
            CHECK (estimated_hours IS NULL OR estimated_hours >= 0);
    END IF;
END $$;

-- Auto-assign sequential Jira-style ticket keys per team (e.g., MKT-1, MKT-2)
CREATE OR REPLACE FUNCTION public.assign_task_ticket_key()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_slug TEXT;
    v_prefix TEXT;
    v_next_num INT;
BEGIN
    IF NEW.task_number IS NULL OR NEW.task_number <= 0 OR COALESCE(TRIM(NEW.task_key), '') = '' THEN
        PERFORM pg_advisory_xact_lock(hashtext(NEW.team_id::TEXT));

        SELECT t.slug INTO v_slug FROM public.team t WHERE t.id = NEW.team_id;
        v_prefix := UPPER(LEFT(REGEXP_REPLACE(COALESCE(v_slug, 'TSK'), '[^a-zA-Z0-9]', '', 'g'), 4));
        IF v_prefix = '' THEN
            v_prefix := 'TSK';
        END IF;

        SELECT COALESCE(MAX(task_number), 0) + 1
        INTO v_next_num
        FROM public.task
        WHERE team_id = NEW.team_id;

        NEW.task_number := v_next_num;
        NEW.task_key := v_prefix || '-' || v_next_num::TEXT;
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS assign_task_ticket_key_trigger ON public.task;
CREATE TRIGGER assign_task_ticket_key_trigger
    BEFORE INSERT ON public.task
    FOR EACH ROW
    EXECUTE FUNCTION public.assign_task_ticket_key();

-- Backfill ticket keys for existing tasks
WITH numbered AS (
    SELECT
        t.id,
        ROW_NUMBER() OVER (PARTITION BY t.team_id ORDER BY t.created_at ASC, t.id ASC) AS seq,
        UPPER(LEFT(REGEXP_REPLACE(COALESCE(tm.slug, 'TSK'), '[^a-zA-Z0-9]', '', 'g'), 4)) AS prefix
    FROM public.task t
    JOIN public.team tm ON tm.id = t.team_id
    WHERE t.task_number = 0 OR COALESCE(TRIM(t.task_key), '') = ''
)
UPDATE public.task t
SET
    task_number = n.seq,
    task_key = (CASE WHEN n.prefix = '' THEN 'TSK' ELSE n.prefix END) || '-' || n.seq::TEXT
FROM numbered n
WHERE t.id = n.id;

DROP INDEX IF EXISTS idx_task_team_search_trgm;
ALTER TABLE public.task DROP COLUMN IF EXISTS search_text;
ALTER TABLE public.task
    ADD COLUMN search_text TEXT GENERATED ALWAYS AS (
        COALESCE(task_key, '') || ' ' ||
        COALESCE(title, '') || ' ' ||
        COALESCE(description, '') || ' ' ||
        COALESCE(notes, '')
    ) STORED;

CREATE INDEX IF NOT EXISTS idx_task_team_search_trgm
    ON public.task USING GIN (team_id, search_text gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_task_priority
    ON public.task (team_id, priority);

CREATE INDEX IF NOT EXISTS idx_task_reviewer_id
    ON public.task (reviewer_id);

-- Update task RLS for custom roles (team viewers like QA/Reviewer can read & transition team tasks)
DROP POLICY IF EXISTS "Leaders can manage team task" ON public.task;
CREATE POLICY "Managers can manage team task" ON public.task
    FOR ALL TO authenticated
    USING (
        public.can_manage_team_tasks()
        AND public.is_assigned_to_team(team_id)
    )
    WITH CHECK (
        public.can_manage_team_tasks()
        AND public.is_assigned_to_team(team_id)
        AND (public.is_super_admin() OR sticky_note_id IS NOT NULL)
    );

DROP POLICY IF EXISTS "Team viewers can read team task" ON public.task;
CREATE POLICY "Team viewers can read team task" ON public.task
    FOR SELECT TO authenticated
    USING (
        public.can_view_team_tasks()
        AND public.is_assigned_to_team(team_id)
    );

DROP POLICY IF EXISTS "Team viewers can transition team task" ON public.task;
CREATE POLICY "Team viewers can transition team task" ON public.task
    FOR UPDATE TO authenticated
    USING (
        public.can_view_team_tasks()
        AND public.is_assigned_to_team(team_id)
    )
    WITH CHECK (
        public.can_view_team_tasks()
        AND public.is_assigned_to_team(team_id)
    );

-- Update task_attachment RLS so custom team viewers (QA/Reviewer) can view & upload deliverables
DROP POLICY IF EXISTS "Leaders can view team task_attachment" ON public.task_attachment;
CREATE POLICY "Leaders can view team task_attachment" ON public.task_attachment
    FOR SELECT TO authenticated
    USING (
        public.can_view_team_tasks()
        AND public.is_task_in_my_team(task_id)
    );

DROP POLICY IF EXISTS "Leaders can insert team task_attachment" ON public.task_attachment;
CREATE POLICY "Leaders can insert team task_attachment" ON public.task_attachment
    FOR INSERT TO authenticated
    WITH CHECK (
        public.can_view_team_tasks()
        AND uploaded_by = auth.uid()
        AND public.is_task_in_my_team(task_id)
    );

DROP POLICY IF EXISTS "Leaders can delete team task_attachment" ON public.task_attachment;
CREATE POLICY "Leaders can delete team task_attachment" ON public.task_attachment
    FOR DELETE TO authenticated
    USING (
        (public.can_manage_team_tasks() OR (public.can_view_team_tasks() AND uploaded_by = auth.uid()))
        AND public.is_task_in_my_team(task_id)
    );

-- Update enforce_task_update_rules trigger to use dynamic role_code + 5 Jira transition gates
CREATE OR REPLACE FUNCTION public.enforce_task_update_rules()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_role_code TEXT;
    v_can_manage BOOLEAN := false;
    v_required_fields JSONB := '[]'::jsonb;
    v_is_submit_col BOOLEAN := false;
BEGIN
    IF NEW.column_id IS DISTINCT FROM OLD.column_id THEN
        SELECT kc.is_submit_column
        INTO v_is_submit_col
        FROM public.kanban_column kc
        WHERE kc.id = NEW.column_id;
    END IF;

    IF COALESCE(auth.role(), '') = 'service_role'
       OR (auth.uid() IS NULL AND current_user IN ('postgres', 'supabase_admin', 'supabase_auth_admin'))
    THEN
        IF NEW.column_id IS DISTINCT FROM OLD.column_id
           AND COALESCE(v_is_submit_col, false)
           AND NEW.submitted_at IS NOT DISTINCT FROM OLD.submitted_at
        THEN
            NEW.submitted_at := now();
        END IF;
        RETURN NEW;
    END IF;

    v_role_code := public.get_my_role_code();

    IF v_role_code = 'super_admin' THEN
        IF NEW.column_id IS DISTINCT FROM OLD.column_id
           AND COALESCE(v_is_submit_col, false)
           AND NEW.submitted_at IS NOT DISTINCT FROM OLD.submitted_at
        THEN
            NEW.submitted_at := now();
        END IF;
        RETURN NEW;
    END IF;

    IF v_role_code IS NULL THEN
        RAISE EXCEPTION 'UNAUTHORIZED_TASK_UPDATE';
    END IF;

    v_can_manage := public.can_manage_team_tasks();

    -- Non-managers (members, QA, reviewers) cannot mutate core planning metadata
    IF NOT v_can_manage THEN
        IF NEW.sticky_note_id IS DISTINCT FROM OLD.sticky_note_id
           OR NEW.team_id IS DISTINCT FROM OLD.team_id
           OR NEW.assignee_id IS DISTINCT FROM OLD.assignee_id
           OR NEW.created_by IS DISTINCT FROM OLD.created_by
           OR NEW.title IS DISTINCT FROM OLD.title
           OR NEW.description IS DISTINCT FROM OLD.description
           OR NEW.start_date IS DISTINCT FROM OLD.start_date
           OR NEW.deadline IS DISTINCT FROM OLD.deadline
           OR NEW.priority IS DISTINCT FROM OLD.priority
           OR NEW.task_type IS DISTINCT FROM OLD.task_type
           OR NEW.estimated_hours IS DISTINCT FROM OLD.estimated_hours
           OR NEW.task_number IS DISTINCT FROM OLD.task_number
           OR NEW.task_key IS DISTINCT FROM OLD.task_key
        THEN
            RAISE EXCEPTION 'MEMBER_FIELD_UPDATE_FORBIDDEN';
        END IF;
    END IF;

    IF NEW.column_id IS DISTINCT FROM OLD.column_id THEN
        IF NOT public.can_transition_task(NEW.team_id, OLD.column_id, NEW.column_id, v_role_code) THEN
            RAISE EXCEPTION 'TRANSITION_NOT_ALLOWED';
        END IF;

        SELECT COALESCE(kt.required_fields, '[]'::jsonb)
        INTO v_required_fields
        FROM public.kanban_transition kt
        WHERE kt.from_column_id = OLD.column_id
          AND kt.to_column_id = NEW.column_id
          AND (kt.team_id = NEW.team_id OR kt.team_id IS NULL)
        ORDER BY (kt.team_id IS NOT NULL) DESC
        LIMIT 1;

        IF (v_required_fields ? 'notes') AND COALESCE(TRIM(NEW.notes), '') = '' THEN
            RAISE EXCEPTION 'REQUIRED_TRANSITION_DATA_MISSING:notes';
        END IF;

        IF (v_required_fields ? 'attachment') AND NOT EXISTS (
            SELECT 1
            FROM public.task_attachment ta
            WHERE ta.task_id = NEW.id
        ) THEN
            RAISE EXCEPTION 'REQUIRED_TRANSITION_DATA_MISSING:attachment';
        END IF;

        IF (v_required_fields ? 'air_date') AND NEW.air_date IS NULL THEN
            RAISE EXCEPTION 'REQUIRED_TRANSITION_DATA_MISSING:air_date';
        END IF;

        IF (v_required_fields ? 'reviewer') AND NEW.reviewer_id IS NULL THEN
            RAISE EXCEPTION 'REQUIRED_TRANSITION_DATA_MISSING:reviewer';
        END IF;

        IF (v_required_fields ? 'checklist_complete') AND (
            jsonb_typeof(COALESCE(NEW.checklist, '[]'::jsonb)) <> 'array'
            OR jsonb_array_length(COALESCE(NEW.checklist, '[]'::jsonb)) = 0
            OR EXISTS (
                SELECT 1
                FROM jsonb_array_elements(COALESCE(NEW.checklist, '[]'::jsonb)) AS elem
                WHERE COALESCE((elem ->> 'done')::BOOLEAN, false) = false
            )
        ) THEN
            RAISE EXCEPTION 'REQUIRED_TRANSITION_DATA_MISSING:checklist_complete';
        END IF;

        IF COALESCE(v_is_submit_col, false) THEN
            NEW.submitted_at := now();
        END IF;
    END IF;

    RETURN NEW;
END;
$$;

-- Also update enforce_task_parent_consistency to check can_manage_team_tasks
CREATE OR REPLACE FUNCTION public.enforce_task_parent_consistency()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_sticky_note_team_id UUID;
BEGIN
    IF auth.uid() IS NOT NULL
       AND NOT public.is_super_admin()
       AND NEW.sticky_note_id IS NULL
    THEN
        RAISE EXCEPTION 'TASK_STICKY_NOTE_REQUIRED_FOR_LEADER';
    END IF;

    IF NEW.sticky_note_id IS NOT NULL THEN
        SELECT sn.team_id
        INTO v_sticky_note_team_id
        FROM public.sticky_note sn
        WHERE sn.id = NEW.sticky_note_id;

        IF NOT FOUND THEN
            RAISE EXCEPTION 'PARENT_STICKY_NOTE_NOT_FOUND';
        END IF;

        IF NEW.team_id IS DISTINCT FROM v_sticky_note_team_id THEN
            RAISE EXCEPTION 'TEAM_MISMATCH_WITH_STICKY_NOTE';
        END IF;
    END IF;

    RETURN NEW;
END;
$$;

-- ============================================================================
-- 4. JIRA TASK COMMENTS THREAD (public.task_comment)
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.task_comment (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    task_id UUID NOT NULL REFERENCES public.task(id) ON DELETE CASCADE,
    author_id UUID NOT NULL REFERENCES public.account(id) ON DELETE RESTRICT,
    body TEXT NOT NULL,
    is_transition_note BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS set_timestamp_task_comment ON public.task_comment;
CREATE TRIGGER set_timestamp_task_comment
    BEFORE UPDATE ON public.task_comment
    FOR EACH ROW
    EXECUTE FUNCTION public.trigger_set_timestamp();

ALTER TABLE public.task_comment ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "super_admin can manage all task_comment" ON public.task_comment;
CREATE POLICY "super_admin can manage all task_comment" ON public.task_comment
    FOR ALL TO authenticated
    USING (public.is_super_admin())
    WITH CHECK (public.is_super_admin());

DROP POLICY IF EXISTS "Team viewers can view team task_comment" ON public.task_comment;
CREATE POLICY "Team viewers can view team task_comment" ON public.task_comment
    FOR SELECT TO authenticated
    USING (
        public.can_view_team_tasks()
        AND public.is_task_in_my_team(task_id)
    );

DROP POLICY IF EXISTS "Team viewers can insert team task_comment" ON public.task_comment;
CREATE POLICY "Team viewers can insert team task_comment" ON public.task_comment
    FOR INSERT TO authenticated
    WITH CHECK (
        public.can_view_team_tasks()
        AND author_id = auth.uid()
        AND public.is_task_in_my_team(task_id)
    );

DROP POLICY IF EXISTS "Members can view assigned task_comment" ON public.task_comment;
CREATE POLICY "Members can view assigned task_comment" ON public.task_comment
    FOR SELECT TO authenticated
    USING (public.is_task_assignee(task_id));

DROP POLICY IF EXISTS "Members can insert assigned task_comment" ON public.task_comment;
CREATE POLICY "Members can insert assigned task_comment" ON public.task_comment
    FOR INSERT TO authenticated
    WITH CHECK (
        author_id = auth.uid()
        AND public.is_task_assignee(task_id)
    );

DROP POLICY IF EXISTS "Authors and managers can delete task_comment" ON public.task_comment;
CREATE POLICY "Authors and managers can delete task_comment" ON public.task_comment
    FOR DELETE TO authenticated
    USING (
        (author_id = auth.uid() AND (public.is_task_assignee(task_id) OR public.is_task_in_my_team(task_id)))
        OR (public.can_manage_team_tasks() AND public.is_task_in_my_team(task_id))
    );

CREATE INDEX IF NOT EXISTS idx_task_comment_task_id
    ON public.task_comment (task_id, created_at ASC);

CREATE INDEX IF NOT EXISTS idx_task_comment_author_id
    ON public.task_comment (author_id);
