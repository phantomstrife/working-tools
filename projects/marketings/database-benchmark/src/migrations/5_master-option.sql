-- 1. Enums
DO $$
BEGIN
    CREATE TYPE public.master_option_category AS ENUM (
        'brand',
        'submit_type',
        'member_role',
        'content_format',
        'sticky_note_status',
        'submission_status'
    );
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

-- 2. Table Definition
CREATE TABLE IF NOT EXISTS public.master_option (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    category public.master_option_category NOT NULL,
    code TEXT NOT NULL,
    label_i18n JSONB NOT NULL,
    color TEXT,
    order_index INT NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    search_text TEXT GENERATED ALWAYS AS (
        COALESCE(code, '') || ' ' ||
        COALESCE(label_i18n ->> 'en', '') || ' ' ||
        COALESCE(label_i18n ->> 'vi', '')
    ) STORED,

    UNIQUE (category, code)
);

-- 3.1 Functions

-- 3.2 Triggers
DROP TRIGGER IF EXISTS set_timestamp_master_option ON public.master_option;
CREATE TRIGGER set_timestamp_master_option
    BEFORE UPDATE ON public.master_option
    FOR EACH ROW
    EXECUTE FUNCTION public.trigger_set_timestamp();

-- 4. Row Level Security
ALTER TABLE public.master_option ENABLE ROW LEVEL SECURITY;

-- 4.1 super_admin can manage all master options
DROP POLICY IF EXISTS "super_admin can manage all master_option" ON public.master_option;
CREATE POLICY "super_admin can manage all master_option" ON public.master_option
    FOR ALL TO authenticated
    USING (public.is_super_admin())
    WITH CHECK (public.is_super_admin());

-- 4.2 Authenticated users can view active master options
DROP POLICY IF EXISTS "Authenticated users can view active master_option" ON public.master_option;
CREATE POLICY "Authenticated users can view active master_option" ON public.master_option
    FOR SELECT TO authenticated
    USING (is_active = true);

-- 5. Indexes
CREATE INDEX IF NOT EXISTS idx_master_option_search_trgm
    ON public.master_option USING GIN (search_text gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_master_option_category_order
    ON public.master_option (category, is_active, order_index ASC);
