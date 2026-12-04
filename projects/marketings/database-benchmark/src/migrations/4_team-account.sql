-- 1. Enums

-- 2. Table Definition
CREATE TABLE IF NOT EXISTS public.team_account (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    team_id UUID NOT NULL REFERENCES public.team(id) ON DELETE CASCADE,
    account_id UUID NOT NULL REFERENCES public.account(id) ON DELETE CASCADE,
    assigned_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    UNIQUE (team_id, account_id)
);

-- 3.1 Functions
CREATE OR REPLACE FUNCTION public.is_assigned_to_team(p_team_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.team_account ta
        JOIN public.account a ON a.id = ta.account_id
        JOIN public.team t ON t.id = ta.team_id
        WHERE ta.team_id = p_team_id
          AND ta.account_id = auth.uid()
          AND a.is_active = true
          AND t.is_active = true
    );
$$;

CREATE OR REPLACE FUNCTION public.shares_team_with_me(p_account_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.team_account my_ta
        JOIN public.team_account peer_ta ON peer_ta.team_id = my_ta.team_id
        JOIN public.team t ON t.id = my_ta.team_id
        WHERE my_ta.account_id = auth.uid()
          AND peer_ta.account_id = p_account_id
          AND t.is_active = true
    );
$$;

-- 3.2 Triggers

-- 4. Row Level Security
ALTER TABLE public.team_account ENABLE ROW LEVEL SECURITY;

-- 4.1 super_admin can manage all team assignments
DROP POLICY IF EXISTS "super_admin can manage all team_account" ON public.team_account;
CREATE POLICY "super_admin can manage all team_account" ON public.team_account
    FOR ALL TO authenticated
    USING (public.is_super_admin())
    WITH CHECK (public.is_super_admin());

-- 4.2 Users can view assignments for teams they belong to
DROP POLICY IF EXISTS "Users can view assigned team_account" ON public.team_account;
CREATE POLICY "Users can view assigned team_account" ON public.team_account
    FOR SELECT TO authenticated
    USING (
        account_id = auth.uid()
        OR public.is_assigned_to_team(team_id)
    );

-- 4.3 Grant assigned users read access on public.team
DROP POLICY IF EXISTS "Users can view assigned teams" ON public.team;
CREATE POLICY "Users can view assigned teams" ON public.team
    FOR SELECT TO authenticated
    USING (public.is_assigned_to_team(id));

-- 4.4 Grant leaders read access to accounts sharing at least one assigned team
DROP POLICY IF EXISTS "Leaders can view shared team accounts" ON public.account;
CREATE POLICY "Leaders can view shared team accounts" ON public.account
    FOR SELECT TO authenticated
    USING (
        public.get_my_role() = 'leader'::public.account_role
        AND public.shares_team_with_me(id)
    );

-- 5. Indexes
CREATE INDEX IF NOT EXISTS idx_team_account_team_id
    ON public.team_account (team_id);

CREATE INDEX IF NOT EXISTS idx_team_account_account_id
    ON public.team_account (account_id);
