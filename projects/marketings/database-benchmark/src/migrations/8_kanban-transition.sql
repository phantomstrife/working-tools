-- 1. Enums

-- 2. Table Definition
CREATE TABLE IF NOT EXISTS public.kanban_transition (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    team_id UUID NULL REFERENCES public.team(id) ON DELETE CASCADE,
    from_column_id UUID NOT NULL REFERENCES public.kanban_column(id) ON DELETE CASCADE,
    to_column_id UUID NOT NULL REFERENCES public.kanban_column(id) ON DELETE CASCADE,
    allowed_roles public.account_role[] NOT NULL DEFAULT ARRAY['leader'::public.account_role, 'super_admin'::public.account_role],
    required_fields JSONB NOT NULL DEFAULT '[]'::jsonb,
    popup_prompt_i18n JSONB,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT chk_kanban_transition_distinct_columns CHECK (from_column_id <> to_column_id)
);

-- 3.1 Functions
CREATE OR REPLACE FUNCTION public.can_transition_task(
    p_team_id UUID,
    p_from_col UUID,
    p_to_col UUID,
    p_role public.account_role
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
DECLARE
    v_rule_active BOOLEAN;
    v_allowed_roles public.account_role[];
BEGIN
    IF p_role = 'super_admin'::public.account_role THEN
        RETURN true;
    END IF;

    IF p_role IS NULL OR p_from_col IS NULL OR p_to_col IS NULL OR p_from_col = p_to_col THEN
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

    RETURN p_role = ANY(v_allowed_roles);
END;
$$;

-- 3.2 Triggers

-- 4. Row Level Security
ALTER TABLE public.kanban_transition ENABLE ROW LEVEL SECURITY;

-- 4.1 super_admin can manage global and team transition rules
DROP POLICY IF EXISTS "super_admin can manage all kanban_transition" ON public.kanban_transition;
CREATE POLICY "super_admin can manage all kanban_transition" ON public.kanban_transition
    FOR ALL TO authenticated
    USING (public.is_super_admin())
    WITH CHECK (public.is_super_admin());

-- 4.2 Authenticated users can view global rules and rules for their assigned teams
DROP POLICY IF EXISTS "Authenticated users can view kanban_transition" ON public.kanban_transition;
CREATE POLICY "Authenticated users can view kanban_transition" ON public.kanban_transition
    FOR SELECT TO authenticated
    USING (
        team_id IS NULL
        OR public.is_assigned_to_team(team_id)
    );

-- 4.3 Leaders can manage team-specific rules for their assigned teams
DROP POLICY IF EXISTS "Leaders can manage team kanban_transition" ON public.kanban_transition;
CREATE POLICY "Leaders can manage team kanban_transition" ON public.kanban_transition
    FOR ALL TO authenticated
    USING (
        public.get_my_role() = 'leader'::public.account_role
        AND team_id IS NOT NULL
        AND public.is_assigned_to_team(team_id)
    )
    WITH CHECK (
        public.get_my_role() = 'leader'::public.account_role
        AND team_id IS NOT NULL
        AND public.is_assigned_to_team(team_id)
    );

-- 5. Indexes
CREATE UNIQUE INDEX IF NOT EXISTS uq_kanban_transition_global
    ON public.kanban_transition (from_column_id, to_column_id)
    WHERE team_id IS NULL;

CREATE UNIQUE INDEX IF NOT EXISTS uq_kanban_transition_team
    ON public.kanban_transition (team_id, from_column_id, to_column_id)
    WHERE team_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_kanban_transition_team_id
    ON public.kanban_transition (team_id);

CREATE INDEX IF NOT EXISTS idx_kanban_transition_from_to
    ON public.kanban_transition (from_column_id, to_column_id);
