-- 1. Enums

-- 2. Table Definition
CREATE TABLE IF NOT EXISTS public.team_kanban_column (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    team_id UUID NOT NULL REFERENCES public.team(id) ON DELETE CASCADE,
    column_id UUID NOT NULL REFERENCES public.kanban_column(id) ON DELETE CASCADE,
    order_index INT NOT NULL DEFAULT 0,
    is_initial BOOLEAN NOT NULL DEFAULT false,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    UNIQUE (team_id, column_id)
);

-- 3.1 Functions

-- 3.2 Triggers

-- 4. Row Level Security
ALTER TABLE public.team_kanban_column ENABLE ROW LEVEL SECURITY;

-- 4.1 super_admin can manage all team kanban columns
DROP POLICY IF EXISTS "super_admin can manage all team_kanban_column" ON public.team_kanban_column;
CREATE POLICY "super_admin can manage all team_kanban_column" ON public.team_kanban_column
    FOR ALL TO authenticated
    USING (public.is_super_admin())
    WITH CHECK (public.is_super_admin());

-- 4.2 Assigned users can view their team's kanban columns
DROP POLICY IF EXISTS "Users can view assigned team_kanban_column" ON public.team_kanban_column;
CREATE POLICY "Users can view assigned team_kanban_column" ON public.team_kanban_column
    FOR SELECT TO authenticated
    USING (public.is_assigned_to_team(team_id));

-- 4.3 Leaders can manage kanban columns for their assigned teams
DROP POLICY IF EXISTS "Leaders can manage assigned team_kanban_column" ON public.team_kanban_column;
CREATE POLICY "Leaders can manage assigned team_kanban_column" ON public.team_kanban_column
    FOR ALL TO authenticated
    USING (
        public.get_my_role() = 'leader'::public.account_role
        AND public.is_assigned_to_team(team_id)
    )
    WITH CHECK (
        public.get_my_role() = 'leader'::public.account_role
        AND public.is_assigned_to_team(team_id)
    );

-- 5. Indexes
CREATE INDEX IF NOT EXISTS idx_team_kanban_column_team_order
    ON public.team_kanban_column (team_id, is_active, order_index ASC);

CREATE INDEX IF NOT EXISTS idx_team_kanban_column_column_id
    ON public.team_kanban_column (column_id);
