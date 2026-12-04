-- 1. Enums

-- 2. Table Definition
CREATE TABLE IF NOT EXISTS public.team (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    description TEXT,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    search_text TEXT GENERATED ALWAYS AS (
        COALESCE(name, '') || ' ' ||
        COALESCE(slug, '') || ' ' ||
        COALESCE(description, '')
    ) STORED
);

-- 3.1 Functions

-- 3.2 Triggers
DROP TRIGGER IF EXISTS set_timestamp_team ON public.team;
CREATE TRIGGER set_timestamp_team
    BEFORE UPDATE ON public.team
    FOR EACH ROW
    EXECUTE FUNCTION public.trigger_set_timestamp();

-- 4. Row Level Security
ALTER TABLE public.team ENABLE ROW LEVEL SECURITY;

-- 4.1 super_admin can manage all teams (team member read policy added in 4_team-account.sql)
DROP POLICY IF EXISTS "super_admin can manage all teams" ON public.team;
CREATE POLICY "super_admin can manage all teams" ON public.team
    FOR ALL TO authenticated
    USING (public.is_super_admin())
    WITH CHECK (public.is_super_admin());

-- 5. Indexes
CREATE INDEX IF NOT EXISTS idx_team_search_trgm
    ON public.team USING GIN (search_text gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_team_active_created
    ON public.team (is_active, created_at DESC);
