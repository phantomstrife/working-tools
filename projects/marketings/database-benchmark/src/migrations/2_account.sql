-- 1. Enums
DO $$
BEGIN
    CREATE TYPE public.account_role AS ENUM (
        'super_admin',
        'leader',
        'member'
    );
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

-- 2. Table Definition
CREATE TABLE IF NOT EXISTS public.account (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL UNIQUE,
    full_name TEXT NOT NULL,
    role public.account_role NOT NULL DEFAULT 'member',
    avatar_url TEXT,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    search_text TEXT GENERATED ALWAYS AS (
        COALESCE(full_name, '') || ' ' ||
        COALESCE(email, '')
    ) STORED
);

-- 3.1 Functions
CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS public.account_role
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
    SELECT role
    FROM public.account
    WHERE id = auth.uid()
      AND is_active = true;
$$;

CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
    SELECT COALESCE(public.get_my_role() = 'super_admin'::public.account_role, false);
$$;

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
       OR NEW.is_active IS DISTINCT FROM OLD.is_active
       OR NEW.created_at IS DISTINCT FROM OLD.created_at
    THEN
        RAISE EXCEPTION 'ACCOUNT_PRIVILEGED_FIELD_FORBIDDEN';
    END IF;

    RETURN NEW;
END;
$$;

-- 3.2 Triggers
DROP TRIGGER IF EXISTS set_timestamp_account ON public.account;
CREATE TRIGGER set_timestamp_account
    BEFORE UPDATE ON public.account
    FOR EACH ROW
    EXECUTE FUNCTION public.trigger_set_timestamp();

DROP TRIGGER IF EXISTS on_account_metadata_changed ON public.account;
CREATE TRIGGER on_account_metadata_changed
    AFTER INSERT OR UPDATE OF role, is_active ON public.account
    FOR EACH ROW
    EXECUTE PROCEDURE public.sync_account_metadata_to_auth();

DROP TRIGGER IF EXISTS enforce_account_update_rules_trigger ON public.account;
CREATE TRIGGER enforce_account_update_rules_trigger
    BEFORE UPDATE ON public.account
    FOR EACH ROW
    EXECUTE FUNCTION public.enforce_account_update_rules();

-- 4. Row Level Security
ALTER TABLE public.account ENABLE ROW LEVEL SECURITY;

-- 4.1 super_admin full access
DROP POLICY IF EXISTS "super_admin can manage all accounts" ON public.account;
CREATE POLICY "super_admin can manage all accounts" ON public.account
    FOR ALL TO authenticated
    USING (public.is_super_admin())
    WITH CHECK (public.is_super_admin());

-- 4.2 Users can view and update their own profile (role & is_active locked by trigger)
DROP POLICY IF EXISTS "Users can view own account" ON public.account;
CREATE POLICY "Users can view own account" ON public.account
    FOR SELECT TO authenticated
    USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own account" ON public.account;
CREATE POLICY "Users can update own account" ON public.account
    FOR UPDATE TO authenticated
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

-- 5. Indexes
CREATE INDEX IF NOT EXISTS idx_account_search_trgm
    ON public.account USING GIN (search_text gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_account_role_active
    ON public.account (role, is_active, created_at DESC);
