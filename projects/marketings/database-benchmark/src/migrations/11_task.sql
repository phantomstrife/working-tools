-- 1. Enums

-- 2. Table Definition
CREATE TABLE IF NOT EXISTS public.task (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    sticky_note_id UUID NULL REFERENCES public.sticky_note(id) ON DELETE CASCADE,
    team_id UUID NOT NULL REFERENCES public.team(id) ON DELETE RESTRICT,
    assignee_id UUID NOT NULL REFERENCES public.account(id) ON DELETE RESTRICT,
    created_by UUID NOT NULL REFERENCES public.account(id) ON DELETE RESTRICT,
    column_id UUID NOT NULL REFERENCES public.kanban_column(id) ON DELETE RESTRICT,
    position INT NOT NULL DEFAULT 0,
    title TEXT NOT NULL,
    description TEXT,
    start_date DATE NOT NULL,
    deadline DATE NOT NULL,
    air_date DATE,
    submitted_at TIMESTAMPTZ,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    search_text TEXT GENERATED ALWAYS AS (
        COALESCE(title, '') || ' ' ||
        COALESCE(description, '') || ' ' ||
        COALESCE(notes, '')
    ) STORED,

    CONSTRAINT chk_task_dates CHECK (deadline >= start_date)
);

-- 3.1 Functions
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
       AND public.get_my_role() = 'leader'::public.account_role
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

CREATE OR REPLACE FUNCTION public.enforce_sticky_note_team_immutability()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    IF NEW.team_id IS DISTINCT FROM OLD.team_id THEN
        IF EXISTS (SELECT 1 FROM public.task t WHERE t.sticky_note_id = NEW.id) THEN
            RAISE EXCEPTION 'CANNOT_CHANGE_TEAM_WITH_EXISTING_TASKS';
        END IF;
    END IF;

    RETURN NEW;
END;
$$;

-- 3.2 Triggers
DROP TRIGGER IF EXISTS set_timestamp_task ON public.task;
CREATE TRIGGER set_timestamp_task
    BEFORE UPDATE ON public.task
    FOR EACH ROW
    EXECUTE FUNCTION public.trigger_set_timestamp();

DROP TRIGGER IF EXISTS enforce_task_parent_consistency_trigger ON public.task;
CREATE TRIGGER enforce_task_parent_consistency_trigger
    BEFORE INSERT OR UPDATE ON public.task
    FOR EACH ROW
    EXECUTE FUNCTION public.enforce_task_parent_consistency();

DROP TRIGGER IF EXISTS enforce_sticky_note_team_immutability_trigger ON public.sticky_note;
CREATE TRIGGER enforce_sticky_note_team_immutability_trigger
    BEFORE UPDATE ON public.sticky_note
    FOR EACH ROW
    EXECUTE FUNCTION public.enforce_sticky_note_team_immutability();

-- 4. Row Level Security
ALTER TABLE public.task ENABLE ROW LEVEL SECURITY;

-- 4.1 super_admin can manage all tasks (sticky_note_id may be NULL)
DROP POLICY IF EXISTS "super_admin can manage all task" ON public.task;
CREATE POLICY "super_admin can manage all task" ON public.task
    FOR ALL TO authenticated
    USING (public.is_super_admin())
    WITH CHECK (public.is_super_admin());

-- 4.2 Members can view and update strictly tasks assigned to them
DROP POLICY IF EXISTS "Members can view assigned task" ON public.task;
CREATE POLICY "Members can view assigned task" ON public.task
    FOR SELECT TO authenticated
    USING (
        public.get_my_role() = 'member'::public.account_role
        AND assignee_id = auth.uid()
    );

DROP POLICY IF EXISTS "Members can update assigned task" ON public.task;
CREATE POLICY "Members can update assigned task" ON public.task
    FOR UPDATE TO authenticated
    USING (
        public.get_my_role() = 'member'::public.account_role
        AND assignee_id = auth.uid()
    )
    WITH CHECK (
        public.get_my_role() = 'member'::public.account_role
        AND assignee_id = auth.uid()
    );

-- 4.3 Leaders can manage tasks strictly for assigned teams with sticky_note_id NOT NULL
DROP POLICY IF EXISTS "Leaders can manage team task" ON public.task;
CREATE POLICY "Leaders can manage team task" ON public.task
    FOR ALL TO authenticated
    USING (
        public.get_my_role() = 'leader'::public.account_role
        AND public.is_assigned_to_team(team_id)
    )
    WITH CHECK (
        public.get_my_role() = 'leader'::public.account_role
        AND public.is_assigned_to_team(team_id)
        AND sticky_note_id IS NOT NULL
    );

-- 5. Indexes
CREATE INDEX IF NOT EXISTS idx_task_team_search_trgm
    ON public.task USING GIN (team_id, search_text gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_task_sticky_note_id
    ON public.task (sticky_note_id);

CREATE INDEX IF NOT EXISTS idx_task_team_column_position
    ON public.task (team_id, column_id, position ASC);

CREATE INDEX IF NOT EXISTS idx_task_assignee_id
    ON public.task (assignee_id, deadline ASC);

CREATE INDEX IF NOT EXISTS idx_task_created_by
    ON public.task (created_by);

CREATE INDEX IF NOT EXISTS idx_task_column_id
    ON public.task (column_id);

CREATE INDEX IF NOT EXISTS idx_task_start_date
    ON public.task (start_date);

CREATE INDEX IF NOT EXISTS idx_task_deadline
    ON public.task (deadline);

CREATE INDEX IF NOT EXISTS idx_task_air_date
    ON public.task (air_date);

CREATE INDEX IF NOT EXISTS idx_task_calendar_span
    ON public.task (team_id, start_date, deadline);
