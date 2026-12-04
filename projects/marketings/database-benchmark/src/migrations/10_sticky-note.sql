-- 1. Enums

-- 2. Table Definition
CREATE TABLE IF NOT EXISTS public.sticky_note (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    submission_id UUID NULL REFERENCES public.submission(id) ON DELETE CASCADE,
    team_id UUID NOT NULL REFERENCES public.team(id) ON DELETE RESTRICT,
    created_by UUID NOT NULL REFERENCES public.account(id) ON DELETE RESTRICT,
    title TEXT NOT NULL,
    content TEXT,
    content_format_id UUID REFERENCES public.master_option(id) ON DELETE SET NULL,
    content_direction_ref TEXT,
    input_date DATE,
    output_requirement TEXT,
    deadline DATE,
    status_id UUID REFERENCES public.master_option(id) ON DELETE SET NULL,
    is_checked BOOLEAN NOT NULL DEFAULT false,
    air_date DATE,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    search_text TEXT GENERATED ALWAYS AS (
        COALESCE(title, '') || ' ' ||
        COALESCE(content, '') || ' ' ||
        COALESCE(output_requirement, '') || ' ' ||
        COALESCE(notes, '')
    ) STORED
);

-- 3.1 Functions
CREATE OR REPLACE FUNCTION public.enforce_sticky_note_parent_consistency()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_submission_team_id UUID;
BEGIN
    IF auth.uid() IS NOT NULL
       AND public.get_my_role() = 'leader'::public.account_role
       AND NEW.submission_id IS NULL
    THEN
        RAISE EXCEPTION 'STICKY_NOTE_SUBMISSION_REQUIRED_FOR_LEADER';
    END IF;

    IF NEW.submission_id IS NOT NULL THEN
        SELECT s.team_id
        INTO v_submission_team_id
        FROM public.submission s
        WHERE s.id = NEW.submission_id;

        IF NOT FOUND THEN
            RAISE EXCEPTION 'PARENT_SUBMISSION_NOT_FOUND';
        END IF;

        IF NEW.team_id IS DISTINCT FROM v_submission_team_id THEN
            RAISE EXCEPTION 'TEAM_MISMATCH_WITH_SUBMISSION';
        END IF;
    END IF;

    RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.enforce_submission_team_immutability()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    IF NEW.team_id IS DISTINCT FROM OLD.team_id THEN
        IF EXISTS (SELECT 1 FROM public.sticky_note sn WHERE sn.submission_id = NEW.id) THEN
            RAISE EXCEPTION 'CANNOT_CHANGE_TEAM_WITH_EXISTING_STICKY_NOTES';
        END IF;
    END IF;

    RETURN NEW;
END;
$$;

-- 3.2 Triggers
DROP TRIGGER IF EXISTS set_timestamp_sticky_note ON public.sticky_note;
CREATE TRIGGER set_timestamp_sticky_note
    BEFORE UPDATE ON public.sticky_note
    FOR EACH ROW
    EXECUTE FUNCTION public.trigger_set_timestamp();

DROP TRIGGER IF EXISTS enforce_sticky_note_parent_consistency_trigger ON public.sticky_note;
CREATE TRIGGER enforce_sticky_note_parent_consistency_trigger
    BEFORE INSERT OR UPDATE ON public.sticky_note
    FOR EACH ROW
    EXECUTE FUNCTION public.enforce_sticky_note_parent_consistency();

DROP TRIGGER IF EXISTS enforce_submission_team_immutability_trigger ON public.submission;
CREATE TRIGGER enforce_submission_team_immutability_trigger
    BEFORE UPDATE ON public.submission
    FOR EACH ROW
    EXECUTE FUNCTION public.enforce_submission_team_immutability();

-- 4. Row Level Security
ALTER TABLE public.sticky_note ENABLE ROW LEVEL SECURITY;

-- 4.1 super_admin can manage all sticky notes (submission_id may be NULL)
DROP POLICY IF EXISTS "super_admin can manage all sticky_note" ON public.sticky_note;
CREATE POLICY "super_admin can manage all sticky_note" ON public.sticky_note
    FOR ALL TO authenticated
    USING (public.is_super_admin())
    WITH CHECK (public.is_super_admin());

-- 4.2 Leaders can manage sticky notes strictly for assigned teams with submission_id NOT NULL
-- Note: Members have ZERO policies on sticky_note
DROP POLICY IF EXISTS "Leaders can manage team sticky_note" ON public.sticky_note;
CREATE POLICY "Leaders can manage team sticky_note" ON public.sticky_note
    FOR ALL TO authenticated
    USING (
        public.get_my_role() = 'leader'::public.account_role
        AND public.is_assigned_to_team(team_id)
    )
    WITH CHECK (
        public.get_my_role() = 'leader'::public.account_role
        AND public.is_assigned_to_team(team_id)
        AND submission_id IS NOT NULL
    );

-- 5. Indexes
CREATE INDEX IF NOT EXISTS idx_sticky_note_team_search_trgm
    ON public.sticky_note USING GIN (team_id, search_text gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_sticky_note_submission_id
    ON public.sticky_note (submission_id);

CREATE INDEX IF NOT EXISTS idx_sticky_note_team_id
    ON public.sticky_note (team_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_sticky_note_created_by
    ON public.sticky_note (created_by);

CREATE INDEX IF NOT EXISTS idx_sticky_note_content_format_id
    ON public.sticky_note (content_format_id);

CREATE INDEX IF NOT EXISTS idx_sticky_note_status_id
    ON public.sticky_note (status_id);

CREATE INDEX IF NOT EXISTS idx_sticky_note_deadline
    ON public.sticky_note (deadline);

CREATE INDEX IF NOT EXISTS idx_sticky_note_air_date
    ON public.sticky_note (air_date);
