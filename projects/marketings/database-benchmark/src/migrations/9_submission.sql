-- 1. Enums

-- 2. Table Definition
CREATE TABLE IF NOT EXISTS public.submission (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    team_id UUID NOT NULL REFERENCES public.team(id) ON DELETE RESTRICT,
    member_id UUID NOT NULL REFERENCES public.account(id) ON DELETE RESTRICT,
    event_name TEXT NOT NULL,
    event_date DATE NOT NULL,
    iso_year INT GENERATED ALWAYS AS (EXTRACT(ISOYEAR FROM event_date)::INT) STORED,
    week_number INT GENERATED ALWAYS AS (EXTRACT(WEEK FROM event_date)::INT) STORED,
    brand_id UUID NOT NULL REFERENCES public.master_option(id) ON DELETE RESTRICT,
    member_role_id UUID NOT NULL REFERENCES public.master_option(id) ON DELETE RESTRICT,
    submit_type_id UUID NOT NULL REFERENCES public.master_option(id) ON DELETE RESTRICT,
    event_brief TEXT NOT NULL,
    status_id UUID REFERENCES public.master_option(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    search_text TEXT GENERATED ALWAYS AS (
        COALESCE(event_name, '') || ' ' ||
        COALESCE(event_brief, '')
    ) STORED
);

-- 3.1 Functions

-- 3.2 Triggers
DROP TRIGGER IF EXISTS set_timestamp_submission ON public.submission;
CREATE TRIGGER set_timestamp_submission
    BEFORE UPDATE ON public.submission
    FOR EACH ROW
    EXECUTE FUNCTION public.trigger_set_timestamp();

-- 4. Row Level Security
ALTER TABLE public.submission ENABLE ROW LEVEL SECURITY;

-- 4.1 super_admin can manage all submissions
DROP POLICY IF EXISTS "super_admin can manage all submission" ON public.submission;
CREATE POLICY "super_admin can manage all submission" ON public.submission
    FOR ALL TO authenticated
    USING (public.is_super_admin())
    WITH CHECK (public.is_super_admin());

-- 4.2 Members can read, insert, and update strictly their own submissions in assigned teams
DROP POLICY IF EXISTS "Members can view own submission" ON public.submission;
CREATE POLICY "Members can view own submission" ON public.submission
    FOR SELECT TO authenticated
    USING (
        public.get_my_role() = 'member'::public.account_role
        AND member_id = auth.uid()
        AND public.is_assigned_to_team(team_id)
    );

DROP POLICY IF EXISTS "Members can insert own submission" ON public.submission;
CREATE POLICY "Members can insert own submission" ON public.submission
    FOR INSERT TO authenticated
    WITH CHECK (
        public.get_my_role() = 'member'::public.account_role
        AND member_id = auth.uid()
        AND public.is_assigned_to_team(team_id)
    );

DROP POLICY IF EXISTS "Members can update own submission" ON public.submission;
CREATE POLICY "Members can update own submission" ON public.submission
    FOR UPDATE TO authenticated
    USING (
        public.get_my_role() = 'member'::public.account_role
        AND member_id = auth.uid()
        AND public.is_assigned_to_team(team_id)
    )
    WITH CHECK (
        public.get_my_role() = 'member'::public.account_role
        AND member_id = auth.uid()
        AND public.is_assigned_to_team(team_id)
    );

-- 4.3 Leaders can read and update submissions belonging to their assigned teams
DROP POLICY IF EXISTS "Leaders can view team submission" ON public.submission;
CREATE POLICY "Leaders can view team submission" ON public.submission
    FOR SELECT TO authenticated
    USING (
        public.get_my_role() = 'leader'::public.account_role
        AND public.is_assigned_to_team(team_id)
    );

DROP POLICY IF EXISTS "Leaders can update team submission" ON public.submission;
CREATE POLICY "Leaders can update team submission" ON public.submission
    FOR UPDATE TO authenticated
    USING (
        public.get_my_role() = 'leader'::public.account_role
        AND public.is_assigned_to_team(team_id)
    )
    WITH CHECK (
        public.get_my_role() = 'leader'::public.account_role
        AND public.is_assigned_to_team(team_id)
    );

-- 5. Indexes
CREATE INDEX IF NOT EXISTS idx_submission_team_search_trgm
    ON public.submission USING GIN (team_id, search_text gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_submission_team_id
    ON public.submission (team_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_submission_member_id
    ON public.submission (member_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_submission_iso_year_week
    ON public.submission (iso_year, week_number);

CREATE INDEX IF NOT EXISTS idx_submission_event_date
    ON public.submission (event_date);

CREATE INDEX IF NOT EXISTS idx_submission_brand_id
    ON public.submission (brand_id);

CREATE INDEX IF NOT EXISTS idx_submission_member_role_id
    ON public.submission (member_role_id);

CREATE INDEX IF NOT EXISTS idx_submission_submit_type_id
    ON public.submission (submit_type_id);

CREATE INDEX IF NOT EXISTS idx_submission_status_id
    ON public.submission (status_id);
