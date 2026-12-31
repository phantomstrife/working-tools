-- ============================================================================
-- Enable Realtime publication and partial check-in indexes on lucky_draw_attendants
-- ============================================================================

BEGIN;

-- 1. Enums
-- (No enum changes required)

-- 2. Table Definition
DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM pg_publication
        WHERE pubname = 'supabase_realtime'
    ) AND NOT EXISTS (
        SELECT 1
        FROM pg_publication_tables
        WHERE pubname = 'supabase_realtime'
          AND schemaname = 'public'
          AND tablename = 'lucky_draw_attendants'
    ) THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.lucky_draw_attendants;
    END IF;
END;
$$;

-- 3.1 Functions
-- (No function changes required)

-- 3.2 Triggers
-- (No trigger changes required)

-- 4. Row Level Security
-- (No RLS policy changes required)

-- 5. Indexes
CREATE INDEX IF NOT EXISTS idx_lucky_draw_attendants_game_checked_in_at
    ON public.lucky_draw_attendants (game_id, checked_in_at DESC, id DESC)
    WHERE is_checked_in = true;

CREATE INDEX IF NOT EXISTS idx_lucky_draw_attendants_game_checked_in_updated_at
    ON public.lucky_draw_attendants (game_id, updated_at DESC)
    WHERE is_checked_in = true;

COMMIT;
