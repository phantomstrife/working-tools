-- 1. Enums

-- 2. Table Definition
CREATE TABLE IF NOT EXISTS public.kanban_column (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    label_i18n JSONB NOT NULL,
    color TEXT NOT NULL DEFAULT '#64748b',
    default_order_index INT NOT NULL DEFAULT 0,
    is_submit_column BOOLEAN NOT NULL DEFAULT false,
    is_terminal BOOLEAN NOT NULL DEFAULT false,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    search_text TEXT GENERATED ALWAYS AS (
        COALESCE(slug, '') || ' ' ||
        COALESCE(label_i18n ->> 'en', '') || ' ' ||
        COALESCE(label_i18n ->> 'vi', '')
    ) STORED
);

-- 3.1 Functions

-- 3.2 Triggers
DROP TRIGGER IF EXISTS set_timestamp_kanban_column ON public.kanban_column;
CREATE TRIGGER set_timestamp_kanban_column
    BEFORE UPDATE ON public.kanban_column
    FOR EACH ROW
    EXECUTE FUNCTION public.trigger_set_timestamp();

-- 4. Row Level Security
ALTER TABLE public.kanban_column ENABLE ROW LEVEL SECURITY;

-- 4.1 super_admin can manage all global kanban columns
DROP POLICY IF EXISTS "super_admin can manage all kanban_column" ON public.kanban_column;
CREATE POLICY "super_admin can manage all kanban_column" ON public.kanban_column
    FOR ALL TO authenticated
    USING (public.is_super_admin())
    WITH CHECK (public.is_super_admin());

-- 4.2 Authenticated users can view active global kanban columns
DROP POLICY IF EXISTS "Authenticated users can view active kanban_column" ON public.kanban_column;
CREATE POLICY "Authenticated users can view active kanban_column" ON public.kanban_column
    FOR SELECT TO authenticated
    USING (is_active = true);

-- 5. Indexes
CREATE INDEX IF NOT EXISTS idx_kanban_column_search_trgm
    ON public.kanban_column USING GIN (search_text gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_kanban_column_active_order
    ON public.kanban_column (is_active, default_order_index ASC);
