-- 1. Enums
DO $$
BEGIN
    CREATE TYPE public.storage_provider_type AS ENUM (
        'supabase',
        's3'
    );
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

-- 2. Table Definition
CREATE TABLE IF NOT EXISTS public.task_attachment (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    task_id UUID NOT NULL REFERENCES public.task(id) ON DELETE CASCADE,
    uploaded_by UUID NOT NULL REFERENCES public.account(id) ON DELETE RESTRICT,
    storage_provider public.storage_provider_type NOT NULL,
    storage_key TEXT NOT NULL,
    file_name TEXT NOT NULL,
    mime_type TEXT,
    file_size BIGINT,
    external_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3.1 Functions
CREATE OR REPLACE FUNCTION public.is_task_assignee(p_task_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.task t
        WHERE t.id = p_task_id
          AND t.assignee_id = auth.uid()
    );
$$;

CREATE OR REPLACE FUNCTION public.is_task_in_my_team(p_task_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.task t
        WHERE t.id = p_task_id
          AND public.is_assigned_to_team(t.team_id)
    );
$$;

-- Task Integrity & Jira No-Backing Trigger (validates transitions & task_attachment requirement)
CREATE OR REPLACE FUNCTION public.enforce_task_update_rules()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_role public.account_role;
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

    v_role := public.get_my_role();

    IF v_role = 'super_admin'::public.account_role THEN
        IF NEW.column_id IS DISTINCT FROM OLD.column_id
           AND COALESCE(v_is_submit_col, false)
           AND NEW.submitted_at IS NOT DISTINCT FROM OLD.submitted_at
        THEN
            NEW.submitted_at := now();
        END IF;
        RETURN NEW;
    END IF;

    IF v_role IS NULL THEN
        RAISE EXCEPTION 'UNAUTHORIZED_TASK_UPDATE';
    END IF;

    IF v_role = 'member'::public.account_role THEN
        IF NEW.sticky_note_id IS DISTINCT FROM OLD.sticky_note_id
           OR NEW.team_id IS DISTINCT FROM OLD.team_id
           OR NEW.assignee_id IS DISTINCT FROM OLD.assignee_id
           OR NEW.created_by IS DISTINCT FROM OLD.created_by
           OR NEW.title IS DISTINCT FROM OLD.title
           OR NEW.description IS DISTINCT FROM OLD.description
           OR NEW.start_date IS DISTINCT FROM OLD.start_date
           OR NEW.deadline IS DISTINCT FROM OLD.deadline
        THEN
            RAISE EXCEPTION 'MEMBER_FIELD_UPDATE_FORBIDDEN';
        END IF;
    END IF;

    IF NEW.column_id IS DISTINCT FROM OLD.column_id THEN
        IF NOT public.can_transition_task(NEW.team_id, OLD.column_id, NEW.column_id, v_role) THEN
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

        IF COALESCE(v_is_submit_col, false) THEN
            NEW.submitted_at := now();
        END IF;
    END IF;

    RETURN NEW;
END;
$$;

-- 3.2 Triggers
DROP TRIGGER IF EXISTS enforce_task_update_rules_trigger ON public.task;
CREATE TRIGGER enforce_task_update_rules_trigger
    BEFORE UPDATE ON public.task
    FOR EACH ROW
    EXECUTE FUNCTION public.enforce_task_update_rules();

-- 4. Row Level Security
ALTER TABLE public.task_attachment ENABLE ROW LEVEL SECURITY;

-- 4.1 super_admin can manage all task attachments
DROP POLICY IF EXISTS "super_admin can manage all task_attachment" ON public.task_attachment;
CREATE POLICY "super_admin can manage all task_attachment" ON public.task_attachment
    FOR ALL TO authenticated
    USING (public.is_super_admin())
    WITH CHECK (public.is_super_admin());

-- 4.2 Members can view, upload, and delete own attachments strictly on tasks assigned to them
DROP POLICY IF EXISTS "Members can view assigned task_attachment" ON public.task_attachment;
CREATE POLICY "Members can view assigned task_attachment" ON public.task_attachment
    FOR SELECT TO authenticated
    USING (
        public.get_my_role() = 'member'::public.account_role
        AND public.is_task_assignee(task_id)
    );

DROP POLICY IF EXISTS "Members can insert assigned task_attachment" ON public.task_attachment;
CREATE POLICY "Members can insert assigned task_attachment" ON public.task_attachment
    FOR INSERT TO authenticated
    WITH CHECK (
        public.get_my_role() = 'member'::public.account_role
        AND uploaded_by = auth.uid()
        AND public.is_task_assignee(task_id)
    );

DROP POLICY IF EXISTS "Members can delete own task_attachment" ON public.task_attachment;
CREATE POLICY "Members can delete own task_attachment" ON public.task_attachment
    FOR DELETE TO authenticated
    USING (
        public.get_my_role() = 'member'::public.account_role
        AND uploaded_by = auth.uid()
        AND public.is_task_assignee(task_id)
    );

-- 4.3 Leaders can view, upload, and delete attachments on tasks belonging to assigned teams
DROP POLICY IF EXISTS "Leaders can view team task_attachment" ON public.task_attachment;
CREATE POLICY "Leaders can view team task_attachment" ON public.task_attachment
    FOR SELECT TO authenticated
    USING (
        public.get_my_role() = 'leader'::public.account_role
        AND public.is_task_in_my_team(task_id)
    );

DROP POLICY IF EXISTS "Leaders can insert team task_attachment" ON public.task_attachment;
CREATE POLICY "Leaders can insert team task_attachment" ON public.task_attachment
    FOR INSERT TO authenticated
    WITH CHECK (
        public.get_my_role() = 'leader'::public.account_role
        AND uploaded_by = auth.uid()
        AND public.is_task_in_my_team(task_id)
    );

DROP POLICY IF EXISTS "Leaders can delete team task_attachment" ON public.task_attachment;
CREATE POLICY "Leaders can delete team task_attachment" ON public.task_attachment
    FOR DELETE TO authenticated
    USING (
        public.get_my_role() = 'leader'::public.account_role
        AND public.is_task_in_my_team(task_id)
    );

-- 5. Indexes
CREATE INDEX IF NOT EXISTS idx_task_attachment_task_id
    ON public.task_attachment (task_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_task_attachment_uploaded_by
    ON public.task_attachment (uploaded_by);
