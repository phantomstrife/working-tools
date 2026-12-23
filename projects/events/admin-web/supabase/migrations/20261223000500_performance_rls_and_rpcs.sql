-- ============================================================================
-- Performance, RLS InitPlan, Trigger Hardening & Atomic Venue RPCs (P0/P1/P2)
-- ============================================================================

-- 1. Enums (Idempotent alignment outside transaction block for PG safety)
ALTER TYPE public.account_role ADD VALUE IF NOT EXISTS 'NOT_ASSIGNED';

ALTER TYPE public.log_action_type ADD VALUE IF NOT EXISTS 'AUTH_LOGIN';
ALTER TYPE public.log_action_type ADD VALUE IF NOT EXISTS 'ACCOUNT_CREATE';
ALTER TYPE public.log_action_type ADD VALUE IF NOT EXISTS 'REPORT_EXPORT';
ALTER TYPE public.log_action_type ADD VALUE IF NOT EXISTS 'ATTENDANT_GUARD_EDIT';
ALTER TYPE public.log_action_type ADD VALUE IF NOT EXISTS 'ATTENDANT_SELF_SERVICE_CONFIRM';
ALTER TYPE public.log_action_type ADD VALUE IF NOT EXISTS 'ATTENDANT_SELF_SERVICE_UPDATE';

BEGIN;

-- 2. Table Definition & Generated Search Column Assertion
-- Ensure expanded salutation constraints are up to date
ALTER TABLE public.lucky_draw_attendants
    DROP CONSTRAINT IF EXISTS lucky_draw_attendants_salutation_check,
    DROP CONSTRAINT IF EXISTS lucky_draw_attendants_representative_salutation_check,
    ADD CONSTRAINT lucky_draw_attendants_salutation_check
        CHECK (salutation IS NULL OR salutation IN ('Anh', 'Chị', 'Ông', 'Bà', 'Cô', 'Chú', 'Ngài')),
    ADD CONSTRAINT lucky_draw_attendants_representative_salutation_check
        CHECK (
            representative_salutation IS NULL
            OR representative_salutation IN ('Anh', 'Chị', 'Ông', 'Bà', 'Cô', 'Chú', 'Ngài')
        );

-- Only rebuild lucky_draw_attendants.search_text if any of the 9 searched columns are missing
DO $$
DECLARE
    v_expr text;
BEGIN
    SELECT pg_get_expr(d.adbin, d.adrelid)
    INTO v_expr
    FROM pg_attribute AS a
    LEFT JOIN pg_attrdef AS d ON d.adrelid = a.attrelid AND d.adnum = a.attnum
    WHERE a.attrelid = 'public.lucky_draw_attendants'::regclass
      AND a.attname = 'search_text'
      AND NOT a.attisdropped;

    IF v_expr IS NULL
       OR v_expr NOT LIKE '%full_name%'
       OR v_expr NOT LIKE '%company_name%'
       OR v_expr NOT LIKE '%citizen_id%'
       OR v_expr NOT LIKE '%phone%'
       OR v_expr NOT LIKE '%email%'
       OR v_expr NOT LIKE '%ticket_code%'
       OR v_expr NOT LIKE '%representative%'
       OR v_expr NOT LIKE '%representative_phone%'
       OR v_expr NOT LIKE '%sale_in_charge%'
    THEN
        DROP INDEX IF EXISTS public.idx_lucky_draw_attendants_game_search;

        ALTER TABLE public.lucky_draw_attendants
            DROP COLUMN IF EXISTS search_text;

        ALTER TABLE public.lucky_draw_attendants
            ADD COLUMN search_text TEXT GENERATED ALWAYS AS (
                COALESCE(full_name, '') || ' ' ||
                COALESCE(email, '') || ' ' ||
                COALESCE(phone, '') || ' ' ||
                COALESCE(ticket_code, '') || ' ' ||
                COALESCE(company_name, '') || ' ' ||
                COALESCE(representative, '') || ' ' ||
                COALESCE(representative_phone, '') || ' ' ||
                COALESCE(citizen_id, '') || ' ' ||
                COALESCE(sale_in_charge, '')
            ) STORED;
    END IF;
END;
$$;

-- 3.1 Functions: Auth Metadata Sync, Zero-Table JWT Helpers, Guards & Venue RPCs
CREATE OR REPLACE FUNCTION public.sync_account_metadata_to_auth()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    UPDATE auth.users
    SET raw_app_meta_data =
        COALESCE(raw_app_meta_data, '{}'::jsonb) ||
        jsonb_build_object(
            'role', NEW.role,
            'company_id', NEW.company_id,
            'is_active', COALESCE(NEW.is_active, true)
        )
    WHERE id = NEW.id;
    RETURN NEW;
END;
$$;

-- Backfill auth.users.raw_app_meta_data (role, company_id, is_active) from public.accounts
UPDATE auth.users AS u
SET raw_app_meta_data =
    COALESCE(u.raw_app_meta_data, '{}'::jsonb) ||
    jsonb_build_object(
        'role', a.role,
        'company_id', a.company_id,
        'is_active', COALESCE(a.is_active, true)
    )
FROM public.accounts AS a
WHERE u.id = a.id;

-- Zero-table-read JWT role helper (returns NULL if account is marked inactive in JWT)
CREATE OR REPLACE FUNCTION public.get_caller_role()
RETURNS public.account_role
LANGUAGE sql
STABLE
SET search_path = ''
AS $$
    SELECT CASE
        WHEN COALESCE((auth.jwt() -> 'app_metadata' ->> 'is_active')::boolean, true) IS FALSE THEN NULL
        WHEN (auth.jwt() -> 'app_metadata' ->> 'role') IN (
            'SUPER_ADMIN',
            'ADMIN',
            'FIELD_STAFF',
            'GUARD',
            'NOT_ASSIGNED'
        )
        THEN (auth.jwt() -> 'app_metadata' ->> 'role')::public.account_role
        ELSE NULL
    END;
$$;

-- Zero-table-read JWT company_id helper
CREATE OR REPLACE FUNCTION public.get_caller_company_id()
RETURNS uuid
LANGUAGE sql
STABLE
SET search_path = ''
AS $$
    SELECT CASE
        WHEN (auth.jwt() -> 'app_metadata' ->> 'company_id') ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
        THEN (auth.jwt() -> 'app_metadata' ->> 'company_id')::uuid
        ELSE NULL
    END;
$$;

CREATE OR REPLACE FUNCTION public.get_event_company_id(target_event_id uuid)
RETURNS uuid
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = ''
AS $$
    SELECT company_id FROM public.events WHERE id = target_event_id;
$$;

CREATE OR REPLACE FUNCTION public.get_log_account_company_id(target_account_id uuid)
RETURNS uuid
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = ''
AS $$
    SELECT company_id FROM public.accounts WHERE id = target_account_id;
$$;

-- Uncorrelated SECURITY DEFINER set-returning helpers:
-- Break cross-table RLS rewrite cycles (e.g., game_accounts <-> events) and execute once per query as hashed InitPlans
CREATE OR REPLACE FUNCTION public.get_caller_company_event_ids()
RETURNS SETOF uuid
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = ''
AS $$
    SELECT e.id
    FROM public.events AS e
    WHERE (SELECT public.get_caller_role()) = 'ADMIN'
      AND e.company_id = (SELECT public.get_caller_company_id());
$$;

CREATE OR REPLACE FUNCTION public.get_caller_company_game_ids()
RETURNS SETOF uuid
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = ''
AS $$
    SELECT g.id
    FROM public.games AS g
    JOIN public.events AS e ON e.id = g.event_id
    WHERE (SELECT public.get_caller_role()) = 'ADMIN'
      AND e.company_id = (SELECT public.get_caller_company_id());
$$;

CREATE OR REPLACE FUNCTION public.get_caller_company_account_ids()
RETURNS SETOF uuid
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = ''
AS $$
    SELECT a.id
    FROM public.accounts AS a
    WHERE (SELECT public.get_caller_role()) = 'ADMIN'
      AND a.company_id = (SELECT public.get_caller_company_id());
$$;

CREATE OR REPLACE FUNCTION public.get_caller_assigned_event_ids()
RETURNS SETOF uuid
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = ''
AS $$
    SELECT ga.event_id
    FROM public.game_accounts AS ga
    WHERE ga.account_id = (SELECT auth.uid());
$$;

CREATE OR REPLACE FUNCTION public.get_caller_assigned_game_ids()
RETURNS SETOF uuid
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = ''
AS $$
    SELECT ga.game_id
    FROM public.game_accounts AS ga
    WHERE ga.account_id = (SELECT auth.uid());
$$;

REVOKE ALL ON FUNCTION public.get_caller_company_event_ids() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_caller_company_event_ids() TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.get_caller_company_game_ids() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_caller_company_game_ids() TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.get_caller_company_account_ids() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_caller_company_account_ids() TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.get_caller_assigned_event_ids() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_caller_assigned_event_ids() TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.get_caller_assigned_game_ids() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_caller_assigned_game_ids() TO authenticated, service_role;

-- Hardened GUARD BEFORE UPDATE trigger (blocks salutation, is_draw_eligible, citizen_id, sale_in_charge, accommodation, etc.)
CREATE OR REPLACE FUNCTION public.enforce_guard_attendant_update()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    IF auth.role() IN ('anon', 'service_role') OR (SELECT auth.uid()) IS NULL THEN
        RETURN NEW;
    END IF;

    IF (SELECT public.get_caller_role()) = 'GUARD' THEN
        IF (
            NEW.id IS DISTINCT FROM OLD.id OR
            NEW.game_id IS DISTINCT FROM OLD.game_id OR
            NEW.salutation IS DISTINCT FROM OLD.salutation OR
            NEW.full_name IS DISTINCT FROM OLD.full_name OR
            NEW.email IS DISTINCT FROM OLD.email OR
            NEW.phone IS DISTINCT FROM OLD.phone OR
            NEW.ticket_code IS DISTINCT FROM OLD.ticket_code OR
            NEW.company_name IS DISTINCT FROM OLD.company_name OR
            NEW.department IS DISTINCT FROM OLD.department OR
            NEW.citizen_id IS DISTINCT FROM OLD.citizen_id OR
            NEW.accommodation IS DISTINCT FROM OLD.accommodation OR
            NEW.sale_in_charge IS DISTINCT FROM OLD.sale_in_charge OR
            NEW.custom_metadata IS DISTINCT FROM OLD.custom_metadata OR
            NEW.qr_code_payload IS DISTINCT FROM OLD.qr_code_payload OR
            NEW.email_status IS DISTINCT FROM OLD.email_status OR
            NEW.email_sent_at IS DISTINCT FROM OLD.email_sent_at OR
            NEW.has_won IS DISTINCT FROM OLD.has_won OR
            NEW.is_draw_eligible IS DISTINCT FROM OLD.is_draw_eligible OR
            NEW.created_at IS DISTINCT FROM OLD.created_at
        ) THEN
            RAISE EXCEPTION 'GUARD can only update representative, representative_salutation, representative_phone, or check-in fields on lucky_draw_attendants';
        END IF;

        IF (
            NEW.is_checked_in IS DISTINCT FROM OLD.is_checked_in OR
            NEW.checked_in_at IS DISTINCT FROM OLD.checked_in_at OR
            NEW.checked_in_by IS DISTINCT FROM OLD.checked_in_by OR
            NEW.check_in_method IS DISTINCT FROM OLD.check_in_method
        ) THEN
            IF NEW.checked_in_by IS DISTINCT FROM (SELECT auth.uid()) THEN
                RAISE EXCEPTION 'GUARD can only attribute check-in updates to themselves';
            END IF;
        END IF;
    END IF;

    RETURN NEW;
END;
$$;

-- Hardened ANON self-service BEFORE UPDATE trigger (preserves salutation, full_name, citizen_id, email, phone, custom_metadata for vip-accommodation; blocks representative_salutation & is_draw_eligible)
CREATE OR REPLACE FUNCTION public.enforce_anon_attendant_update()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    IF auth.role() = 'anon' THEN
        IF (
            NEW.id IS DISTINCT FROM OLD.id OR
            NEW.game_id IS DISTINCT FROM OLD.game_id OR
            NEW.ticket_code IS DISTINCT FROM OLD.ticket_code OR
            NEW.company_name IS DISTINCT FROM OLD.company_name OR
            NEW.department IS DISTINCT FROM OLD.department OR
            NEW.representative_salutation IS DISTINCT FROM OLD.representative_salutation OR
            NEW.representative IS DISTINCT FROM OLD.representative OR
            NEW.representative_phone IS DISTINCT FROM OLD.representative_phone OR
            NEW.accommodation IS DISTINCT FROM OLD.accommodation OR
            NEW.sale_in_charge IS DISTINCT FROM OLD.sale_in_charge OR
            NEW.qr_code_payload IS DISTINCT FROM OLD.qr_code_payload OR
            NEW.email_status IS DISTINCT FROM OLD.email_status OR
            NEW.email_sent_at IS DISTINCT FROM OLD.email_sent_at OR
            NEW.is_checked_in IS DISTINCT FROM OLD.is_checked_in OR
            NEW.checked_in_at IS DISTINCT FROM OLD.checked_in_at OR
            NEW.checked_in_by IS DISTINCT FROM OLD.checked_in_by OR
            NEW.check_in_method IS DISTINCT FROM OLD.check_in_method OR
            NEW.has_won IS DISTINCT FROM OLD.has_won OR
            NEW.is_draw_eligible IS DISTINCT FROM OLD.is_draw_eligible OR
            NEW.created_at IS DISTINCT FROM OLD.created_at
        ) THEN
            RAISE EXCEPTION 'Anonymous users can only update salutation, full_name, email, phone, citizen_id, or custom_metadata on lucky_draw_attendants';
        END IF;
    END IF;

    RETURN NEW;
END;
$$;

-- Atomic Check-In RPC (LOOKUP + CONFIRM in 1 round-trip each, with instant in-DB is_active check)
CREATE OR REPLACE FUNCTION public.check_in_attendant(
    p_game_id uuid,
    p_method public.check_in_method_type,
    p_action text DEFAULT 'CONFIRM',
    p_qr_code_payload text DEFAULT NULL,
    p_attendant_id uuid DEFAULT NULL,
    p_search_query text DEFAULT NULL,
    p_has_rep_salutation boolean DEFAULT false,
    p_rep_salutation text DEFAULT NULL,
    p_has_representative boolean DEFAULT false,
    p_representative text DEFAULT NULL,
    p_has_rep_phone boolean DEFAULT false,
    p_rep_phone text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_caller_id uuid;
    v_role public.account_role;
    v_account_company_id uuid;
    v_is_active boolean;
    v_event_id uuid;
    v_is_dev_only boolean;
    v_event_company_id uuid;
    v_payload text;
    v_att public.lucky_draw_attendants%ROWTYPE;
    v_updated public.lucky_draw_attendants%ROWTYPE;
    v_next_rep_salutation text;
    v_next_rep text;
    v_next_rep_phone text;
    v_rep_salutation_changed boolean := false;
    v_rep_changed boolean := false;
    v_guard_changes jsonb := '{}'::jsonb;
    v_now timestamptz := now();
BEGIN
    v_caller_id := (SELECT auth.uid());
    IF v_caller_id IS NULL THEN
        RAISE EXCEPTION 'services.user.unauthenticated';
    END IF;

    v_payload := COALESCE(btrim(p_qr_code_payload), '');

    IF p_game_id IS NULL
       OR p_action NOT IN ('LOOKUP', 'CONFIRM')
       OR (p_method = 'QR_SCAN' AND v_payload = '' AND p_attendant_id IS NULL)
       OR (p_method = 'MANUAL_SEARCH' AND p_attendant_id IS NULL)
    THEN
        RAISE EXCEPTION 'services.game_lucky_draw.check_in.missing_fields';
    END IF;

    SELECT a.role, a.company_id, COALESCE(a.is_active, false)
    INTO v_role, v_account_company_id, v_is_active
    FROM public.accounts AS a
    WHERE a.id = v_caller_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'services.account.not_found';
    END IF;

    IF NOT v_is_active THEN
        RAISE EXCEPTION 'services.account.deactivated';
    END IF;

    IF v_role NOT IN ('GUARD', 'ADMIN', 'SUPER_ADMIN') THEN
        RAISE EXCEPTION 'services.user.access_denied';
    END IF;

    SELECT g.event_id, COALESCE(g.is_dev_only, false), e.company_id
    INTO v_event_id, v_is_dev_only, v_event_company_id
    FROM public.games AS g
    LEFT JOIN public.events AS e ON e.id = g.event_id
    WHERE g.id = p_game_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'services.game_lucky_draw.game_not_found';
    END IF;

    IF v_role <> 'SUPER_ADMIN' THEN
        IF v_is_dev_only THEN
            RAISE EXCEPTION 'services.game_lucky_draw.game_not_found';
        END IF;

        IF v_event_company_id IS NULL THEN
            RAISE EXCEPTION 'services.game_lucky_draw.check_in.game_not_assigned';
        END IF;

        IF v_role = 'ADMIN' THEN
            IF v_account_company_id IS NULL OR v_event_company_id <> v_account_company_id THEN
                RAISE EXCEPTION 'services.game_lucky_draw.check_in.game_not_assigned';
            END IF;
        ELSE
            IF v_account_company_id IS NOT NULL AND v_event_company_id <> v_account_company_id THEN
                RAISE EXCEPTION 'services.game_lucky_draw.check_in.game_not_assigned';
            END IF;

            IF NOT EXISTS (
                SELECT 1
                FROM public.game_accounts AS ga
                WHERE ga.account_id = v_caller_id
                  AND ga.game_id = p_game_id
                  AND ga.event_id = v_event_id
            ) THEN
                RAISE EXCEPTION 'services.game_lucky_draw.check_in.game_not_assigned';
            END IF;
        END IF;
    END IF;

    IF p_method = 'QR_SCAN' AND v_payload <> '' THEN
        IF split_part(v_payload, ':', 1) = ''
           OR split_part(v_payload, ':', 2) = ''
           OR split_part(v_payload, ':', 3) = ''
        THEN
            RAISE EXCEPTION 'services.game_lucky_draw.check_in.invalid_qr';
        END IF;

        IF split_part(v_payload, ':', 1) <> p_game_id::text THEN
            RAISE EXCEPTION 'services.game_lucky_draw.check_in.qr_wrong_game';
        END IF;

        SELECT *
        INTO v_att
        FROM public.lucky_draw_attendants AS la
        WHERE la.game_id = p_game_id
          AND la.qr_code_payload = v_payload;
    ELSE
        SELECT *
        INTO v_att
        FROM public.lucky_draw_attendants AS la
        WHERE la.game_id = p_game_id
          AND la.id = p_attendant_id;
    END IF;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'services.game_lucky_draw.check_in.attendant_not_found';
    END IF;

    IF p_action = 'LOOKUP' THEN
        RETURN jsonb_build_object(
            'status', CASE WHEN COALESCE(v_att.is_checked_in, false) THEN 'ALREADY_CHECKED_IN' ELSE 'PENDING_CONFIRMATION' END,
            'attendant', jsonb_build_object(
                'id', v_att.id,
                'salutation', v_att.salutation,
                'full_name', v_att.full_name,
                'ticket_code', v_att.ticket_code,
                'email', v_att.email,
                'phone', v_att.phone,
                'company_name', v_att.company_name,
                'department', v_att.department,
                'sale_in_charge', v_att.sale_in_charge,
                'accommodation', v_att.accommodation,
                'representative_salutation', v_att.representative_salutation,
                'representative', v_att.representative,
                'representative_phone', v_att.representative_phone,
                'is_checked_in', v_att.is_checked_in,
                'checked_in_at', v_att.checked_in_at,
                'check_in_method', v_att.check_in_method
            )
        );
    END IF;

    IF COALESCE(v_att.is_checked_in, false) THEN
        RETURN jsonb_build_object(
            'status', 'ALREADY_CHECKED_IN',
            'attendant', jsonb_build_object(
                'id', v_att.id,
                'salutation', v_att.salutation,
                'full_name', v_att.full_name,
                'ticket_code', v_att.ticket_code,
                'email', v_att.email,
                'phone', v_att.phone,
                'company_name', v_att.company_name,
                'department', v_att.department,
                'sale_in_charge', v_att.sale_in_charge,
                'accommodation', v_att.accommodation,
                'representative_salutation', v_att.representative_salutation,
                'representative', v_att.representative,
                'representative_phone', v_att.representative_phone,
                'is_checked_in', v_att.is_checked_in,
                'checked_in_at', v_att.checked_in_at,
                'check_in_method', v_att.check_in_method
            )
        );
    END IF;

    IF p_has_rep_salutation THEN
        v_next_rep_salutation := NULLIF(btrim(COALESCE(p_rep_salutation, '')), '');
        IF v_next_rep_salutation IS NOT NULL
           AND v_next_rep_salutation NOT IN ('Anh', 'Chị', 'Ông', 'Bà', 'Cô', 'Chú', 'Ngài')
        THEN
            RAISE EXCEPTION 'services.game_lucky_draw.attendant.invalid_representative_salutation';
        END IF;
        v_rep_salutation_changed := (v_next_rep_salutation IS DISTINCT FROM v_att.representative_salutation);
    ELSE
        v_next_rep_salutation := v_att.representative_salutation;
    END IF;

    IF p_has_representative THEN
        v_next_rep := NULLIF(btrim(COALESCE(p_representative, '')), '');
    ELSE
        v_next_rep := v_att.representative;
    END IF;

    IF p_has_rep_phone THEN
        v_next_rep_phone := NULLIF(btrim(COALESCE(p_rep_phone, '')), '');
    ELSE
        v_next_rep_phone := v_att.representative_phone;
    END IF;

    v_rep_changed :=
        v_rep_salutation_changed
        OR (v_next_rep IS DISTINCT FROM v_att.representative)
        OR (v_next_rep_phone IS DISTINCT FROM v_att.representative_phone);

    UPDATE public.lucky_draw_attendants AS la
    SET is_checked_in = true,
        checked_in_at = v_now,
        checked_in_by = v_caller_id,
        check_in_method = p_method,
        representative_salutation = CASE WHEN v_rep_changed THEN v_next_rep_salutation ELSE la.representative_salutation END,
        representative = CASE WHEN v_rep_changed THEN v_next_rep ELSE la.representative END,
        representative_phone = CASE WHEN v_rep_changed THEN v_next_rep_phone ELSE la.representative_phone END
    WHERE la.id = v_att.id
      AND la.game_id = p_game_id
      AND COALESCE(la.is_checked_in, false) = false
    RETURNING * INTO v_updated;

    IF NOT FOUND THEN
        SELECT *
        INTO v_updated
        FROM public.lucky_draw_attendants AS la
        WHERE la.id = v_att.id;

        RETURN jsonb_build_object(
            'status', 'ALREADY_CHECKED_IN',
            'attendant', jsonb_build_object(
                'id', v_updated.id,
                'salutation', v_updated.salutation,
                'full_name', v_updated.full_name,
                'ticket_code', v_updated.ticket_code,
                'email', v_updated.email,
                'phone', v_updated.phone,
                'company_name', v_updated.company_name,
                'department', v_updated.department,
                'sale_in_charge', v_updated.sale_in_charge,
                'accommodation', v_updated.accommodation,
                'representative_salutation', v_updated.representative_salutation,
                'representative', v_updated.representative,
                'representative_phone', v_updated.representative_phone,
                'is_checked_in', v_updated.is_checked_in,
                'checked_in_at', v_updated.checked_in_at,
                'check_in_method', v_updated.check_in_method
            )
        );
    END IF;

    INSERT INTO public.logs (
        account_id,
        event_id,
        game_id,
        action_type,
        target_entity,
        target_id,
        metadata
    )
    VALUES (
        v_caller_id,
        v_event_id,
        p_game_id,
        CASE WHEN p_method = 'QR_SCAN' THEN 'CHECKIN_QR_SCAN'::public.log_action_type ELSE 'CHECKIN_MANUAL_SEARCH'::public.log_action_type END,
        'lucky_draw_attendants',
        v_updated.id::text,
        jsonb_build_object(
            'ticket_code', v_updated.ticket_code,
            'representative_salutation', v_next_rep_salutation,
            'previous_representative_salutation', v_att.representative_salutation,
            'representative', v_next_rep,
            'previous_representative', v_att.representative,
            'representative_phone', v_next_rep_phone,
            'previous_representative_phone', v_att.representative_phone
        ) || CASE
            WHEN p_method = 'MANUAL_SEARCH' THEN jsonb_build_object('search_query', COALESCE(p_search_query, ''))
            ELSE '{}'::jsonb
        END
    );

    IF v_rep_changed THEN
        IF v_rep_salutation_changed THEN
            v_guard_changes := v_guard_changes || jsonb_build_object(
                'representative_salutation',
                jsonb_build_object('from', v_att.representative_salutation, 'to', v_next_rep_salutation)
            );
        END IF;

        IF v_next_rep IS DISTINCT FROM v_att.representative THEN
            v_guard_changes := v_guard_changes || jsonb_build_object(
                'representative',
                jsonb_build_object('from', v_att.representative, 'to', v_next_rep)
            );
        END IF;

        IF v_next_rep_phone IS DISTINCT FROM v_att.representative_phone THEN
            v_guard_changes := v_guard_changes || jsonb_build_object(
                'representative_phone',
                jsonb_build_object('from', v_att.representative_phone, 'to', v_next_rep_phone)
            );
        END IF;

        INSERT INTO public.logs (
            account_id,
            event_id,
            game_id,
            action_type,
            target_entity,
            target_id,
            metadata
        )
        VALUES (
            v_caller_id,
            v_event_id,
            p_game_id,
            'ATTENDANT_GUARD_EDIT',
            'lucky_draw_attendants',
            v_updated.id::text,
            jsonb_build_object(
                'ticket_code', v_updated.ticket_code,
                'source', 'QR_CHECK_IN',
                'changes', v_guard_changes
            )
        );
    END IF;

    RETURN jsonb_build_object(
        'status', 'CHECKED_IN',
        'attendant', jsonb_build_object(
            'id', v_updated.id,
            'salutation', v_updated.salutation,
            'full_name', v_updated.full_name,
            'ticket_code', v_updated.ticket_code,
            'email', v_updated.email,
            'phone', v_updated.phone,
            'company_name', v_updated.company_name,
            'department', v_updated.department,
            'sale_in_charge', v_updated.sale_in_charge,
            'accommodation', v_updated.accommodation,
            'representative_salutation', v_updated.representative_salutation,
            'representative', v_updated.representative,
            'representative_phone', v_updated.representative_phone,
            'is_checked_in', v_updated.is_checked_in,
            'checked_in_at', v_updated.checked_in_at,
            'check_in_method', v_updated.check_in_method
        )
    );
END;
$$;

-- Single-pass Check-In Stats RPC
CREATE OR REPLACE FUNCTION public.get_lucky_draw_check_in_stats(p_game_id uuid)
RETURNS TABLE (
    total bigint,
    checked_in bigint
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_caller_id uuid;
    v_role public.account_role;
    v_account_company_id uuid;
    v_is_active boolean;
    v_event_id uuid;
    v_is_dev_only boolean;
    v_event_company_id uuid;
BEGIN
    v_caller_id := (SELECT auth.uid());
    IF v_caller_id IS NULL THEN
        RAISE EXCEPTION 'services.user.unauthenticated';
    END IF;

    SELECT a.role, a.company_id, COALESCE(a.is_active, false)
    INTO v_role, v_account_company_id, v_is_active
    FROM public.accounts AS a
    WHERE a.id = v_caller_id;

    IF NOT FOUND OR NOT v_is_active THEN
        RAISE EXCEPTION 'services.user.unauthenticated';
    END IF;

    IF v_role NOT IN ('GUARD', 'FIELD_STAFF', 'ADMIN', 'SUPER_ADMIN') THEN
        RAISE EXCEPTION 'services.user.access_denied';
    END IF;

    SELECT g.event_id, COALESCE(g.is_dev_only, false), e.company_id
    INTO v_event_id, v_is_dev_only, v_event_company_id
    FROM public.games AS g
    LEFT JOIN public.events AS e ON e.id = g.event_id
    WHERE g.id = p_game_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'services.game_lucky_draw.game_not_found';
    END IF;

    IF v_role <> 'SUPER_ADMIN' THEN
        IF v_is_dev_only OR v_event_company_id IS NULL THEN
            RAISE EXCEPTION 'services.game_lucky_draw.check_in.game_not_assigned';
        END IF;

        IF v_role = 'ADMIN' THEN
            IF v_account_company_id IS NULL OR v_event_company_id <> v_account_company_id THEN
                RAISE EXCEPTION 'services.game_lucky_draw.check_in.game_not_assigned';
            END IF;
        ELSE
            IF v_account_company_id IS NOT NULL AND v_event_company_id <> v_account_company_id THEN
                RAISE EXCEPTION 'services.game_lucky_draw.check_in.game_not_assigned';
            END IF;

            IF NOT EXISTS (
                SELECT 1
                FROM public.game_accounts AS ga
                WHERE ga.account_id = v_caller_id
                  AND ga.game_id = p_game_id
                  AND ga.event_id = v_event_id
            ) THEN
                RAISE EXCEPTION 'services.game_lucky_draw.check_in.game_not_assigned';
            END IF;
        END IF;
    END IF;

    RETURN QUERY
    SELECT
        COUNT(*)::bigint AS total,
        COUNT(*) FILTER (WHERE la.is_checked_in IS TRUE)::bigint AS checked_in
    FROM public.lucky_draw_attendants AS la
    WHERE la.game_id = p_game_id;
END;
$$;

-- Atomic Guard Representative Update RPC (collapses 8 sequential queries into 1)
CREATE OR REPLACE FUNCTION public.update_attendant_representative(
    p_game_id uuid,
    p_attendant_id uuid,
    p_has_rep_salutation boolean DEFAULT false,
    p_rep_salutation text DEFAULT NULL,
    p_representative text DEFAULT NULL,
    p_rep_phone text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_caller_id uuid;
    v_role public.account_role;
    v_account_company_id uuid;
    v_is_active boolean;
    v_event_id uuid;
    v_is_dev_only boolean;
    v_event_company_id uuid;
    v_current public.lucky_draw_attendants%ROWTYPE;
    v_updated public.lucky_draw_attendants%ROWTYPE;
    v_next_rep_salutation text;
    v_next_rep text;
    v_next_rep_phone text;
    v_rep_salutation_changed boolean := false;
    v_changes jsonb := '{}'::jsonb;
BEGIN
    IF p_game_id IS NULL OR p_attendant_id IS NULL THEN
        RAISE EXCEPTION 'services.game_lucky_draw.attendant.not_found';
    END IF;

    v_caller_id := (SELECT auth.uid());
    IF v_caller_id IS NULL THEN
        RAISE EXCEPTION 'services.user.unauthenticated';
    END IF;

    SELECT a.role, a.company_id, COALESCE(a.is_active, false)
    INTO v_role, v_account_company_id, v_is_active
    FROM public.accounts AS a
    WHERE a.id = v_caller_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'services.account.not_found';
    END IF;

    IF NOT v_is_active THEN
        RAISE EXCEPTION 'services.account.deactivated';
    END IF;

    IF v_role NOT IN ('GUARD', 'ADMIN', 'SUPER_ADMIN') THEN
        RAISE EXCEPTION 'services.user.access_denied';
    END IF;

    SELECT g.event_id, COALESCE(g.is_dev_only, false), e.company_id
    INTO v_event_id, v_is_dev_only, v_event_company_id
    FROM public.games AS g
    LEFT JOIN public.events AS e ON e.id = g.event_id
    WHERE g.id = p_game_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'services.game_lucky_draw.game_not_found';
    END IF;

    IF v_role <> 'SUPER_ADMIN' THEN
        IF v_is_dev_only THEN
            RAISE EXCEPTION 'services.game_lucky_draw.game_not_found';
        END IF;

        IF v_event_company_id IS NULL THEN
            RAISE EXCEPTION 'services.game_lucky_draw.check_in.game_not_assigned';
        END IF;

        IF v_role = 'ADMIN' THEN
            IF v_account_company_id IS NULL OR v_event_company_id <> v_account_company_id THEN
                RAISE EXCEPTION 'services.game_lucky_draw.check_in.game_not_assigned';
            END IF;
        ELSE
            IF v_account_company_id IS NOT NULL AND v_event_company_id <> v_account_company_id THEN
                RAISE EXCEPTION 'services.game_lucky_draw.check_in.game_not_assigned';
            END IF;

            IF NOT EXISTS (
                SELECT 1
                FROM public.game_accounts AS ga
                WHERE ga.account_id = v_caller_id
                  AND ga.game_id = p_game_id
                  AND ga.event_id = v_event_id
            ) THEN
                RAISE EXCEPTION 'services.game_lucky_draw.check_in.game_not_assigned';
            END IF;
        END IF;
    END IF;

    SELECT *
    INTO v_current
    FROM public.lucky_draw_attendants AS la
    WHERE la.id = p_attendant_id
      AND la.game_id = p_game_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'services.game_lucky_draw.attendant.not_found';
    END IF;

    IF p_has_rep_salutation THEN
        v_next_rep_salutation := NULLIF(btrim(COALESCE(p_rep_salutation, '')), '');
        IF v_next_rep_salutation IS NOT NULL
           AND v_next_rep_salutation NOT IN ('Anh', 'Chị', 'Ông', 'Bà', 'Cô', 'Chú', 'Ngài')
        THEN
            RAISE EXCEPTION 'services.game_lucky_draw.attendant.invalid_representative_salutation';
        END IF;
        v_rep_salutation_changed := (v_next_rep_salutation IS DISTINCT FROM v_current.representative_salutation);
    ELSE
        v_next_rep_salutation := v_current.representative_salutation;
    END IF;

    v_next_rep := NULLIF(btrim(COALESCE(p_representative, '')), '');
    v_next_rep_phone := NULLIF(btrim(COALESCE(p_rep_phone, '')), '');

    IF NOT v_rep_salutation_changed
       AND v_next_rep IS NOT DISTINCT FROM v_current.representative
       AND v_next_rep_phone IS NOT DISTINCT FROM v_current.representative_phone
    THEN
        RETURN jsonb_build_object(
            'id', v_current.id,
            'salutation', v_current.salutation,
            'full_name', v_current.full_name,
            'ticket_code', v_current.ticket_code,
            'email', v_current.email,
            'phone', v_current.phone,
            'company_name', v_current.company_name,
            'department', v_current.department,
            'sale_in_charge', v_current.sale_in_charge,
            'accommodation', v_current.accommodation,
            'representative_salutation', v_current.representative_salutation,
            'representative', v_current.representative,
            'representative_phone', v_current.representative_phone,
            'is_checked_in', v_current.is_checked_in,
            'checked_in_at', v_current.checked_in_at,
            'check_in_method', v_current.check_in_method
        );
    END IF;

    UPDATE public.lucky_draw_attendants AS la
    SET representative = v_next_rep,
        representative_phone = v_next_rep_phone,
        representative_salutation = CASE WHEN v_rep_salutation_changed THEN v_next_rep_salutation ELSE la.representative_salutation END
    WHERE la.id = p_attendant_id
      AND la.game_id = p_game_id
    RETURNING * INTO v_updated;

    IF v_rep_salutation_changed THEN
        v_changes := v_changes || jsonb_build_object(
            'representative_salutation',
            jsonb_build_object('from', v_current.representative_salutation, 'to', v_next_rep_salutation)
        );
    END IF;

    IF v_next_rep IS DISTINCT FROM v_current.representative THEN
        v_changes := v_changes || jsonb_build_object(
            'representative',
            jsonb_build_object('from', v_current.representative, 'to', v_next_rep)
        );
    END IF;

    IF v_next_rep_phone IS DISTINCT FROM v_current.representative_phone THEN
        v_changes := v_changes || jsonb_build_object(
            'representative_phone',
            jsonb_build_object('from', v_current.representative_phone, 'to', v_next_rep_phone)
        );
    END IF;

    INSERT INTO public.logs (
        account_id,
        event_id,
        game_id,
        action_type,
        target_entity,
        target_id,
        metadata
    )
    VALUES (
        v_caller_id,
        v_event_id,
        p_game_id,
        'ATTENDANT_GUARD_EDIT',
        'lucky_draw_attendants',
        v_updated.id::text,
        jsonb_build_object(
            'ticket_code', v_updated.ticket_code,
            'source', 'GUARD_EDIT',
            'changes', v_changes
        )
    );

    RETURN jsonb_build_object(
        'id', v_updated.id,
        'salutation', v_updated.salutation,
        'full_name', v_updated.full_name,
        'ticket_code', v_updated.ticket_code,
        'email', v_updated.email,
        'phone', v_updated.phone,
        'company_name', v_updated.company_name,
        'department', v_updated.department,
        'sale_in_charge', v_updated.sale_in_charge,
        'accommodation', v_updated.accommodation,
        'representative_salutation', v_updated.representative_salutation,
        'representative', v_updated.representative,
        'representative_phone', v_updated.representative_phone,
        'is_checked_in', v_updated.is_checked_in,
        'checked_in_at', v_updated.checked_in_at,
        'check_in_method', v_updated.check_in_method
    );
END;
$$;

-- Atomic Winner Draw Commit RPC (Option 9B: locks prize & attendant FOR UPDATE, revokes absent winner, commits all 4 writes atomically)
CREATE OR REPLACE FUNCTION public.commit_lucky_draw_winner(
    p_game_id uuid,
    p_prize_id uuid,
    p_attendant_id uuid,
    p_revoke_winner_id uuid DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_caller_id uuid;
    v_role public.account_role;
    v_account_company_id uuid;
    v_is_active boolean;
    v_event_id uuid;
    v_is_dev_only boolean;
    v_event_company_id uuid;
    v_prize public.lucky_draw_prizes%ROWTYPE;
    v_updated_prize public.lucky_draw_prizes%ROWTYPE;
    v_attendant public.lucky_draw_attendants%ROWTYPE;
    v_winner public.lucky_draw_winners%ROWTYPE;
    v_revoked_winner_id uuid := NULL;
    v_revoked_attendant_id uuid := NULL;
    v_revoked_prize_id uuid := NULL;
    v_effective_remaining integer;
BEGIN
    IF p_game_id IS NULL OR p_prize_id IS NULL OR p_attendant_id IS NULL THEN
        RAISE EXCEPTION 'services.game_lucky_draw.draw.missing_fields';
    END IF;

    v_caller_id := (SELECT auth.uid());
    IF v_caller_id IS NULL THEN
        RAISE EXCEPTION 'services.user.unauthenticated';
    END IF;

    SELECT a.role, a.company_id, COALESCE(a.is_active, false)
    INTO v_role, v_account_company_id, v_is_active
    FROM public.accounts AS a
    WHERE a.id = v_caller_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'services.account.not_found';
    END IF;

    IF NOT v_is_active THEN
        RAISE EXCEPTION 'services.account.deactivated';
    END IF;

    IF v_role NOT IN ('FIELD_STAFF', 'ADMIN', 'SUPER_ADMIN') THEN
        RAISE EXCEPTION 'services.user.access_denied';
    END IF;

    SELECT g.event_id, COALESCE(g.is_dev_only, false), e.company_id
    INTO v_event_id, v_is_dev_only, v_event_company_id
    FROM public.games AS g
    LEFT JOIN public.events AS e ON e.id = g.event_id
    WHERE g.id = p_game_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'services.game_lucky_draw.game_not_found';
    END IF;

    IF v_role <> 'SUPER_ADMIN' THEN
        IF v_is_dev_only THEN
            RAISE EXCEPTION 'services.game_lucky_draw.game_not_found';
        END IF;

        IF v_event_company_id IS NULL THEN
            RAISE EXCEPTION 'services.game_lucky_draw.draw.game_not_assigned';
        END IF;

        IF v_role = 'ADMIN' THEN
            IF v_account_company_id IS NULL OR v_event_company_id <> v_account_company_id THEN
                RAISE EXCEPTION 'services.game_lucky_draw.draw.game_not_assigned';
            END IF;
        ELSE
            IF v_account_company_id IS NOT NULL AND v_event_company_id <> v_account_company_id THEN
                RAISE EXCEPTION 'services.game_lucky_draw.draw.game_not_assigned';
            END IF;

            IF NOT EXISTS (
                SELECT 1
                FROM public.game_accounts AS ga
                WHERE ga.account_id = v_caller_id
                  AND ga.game_id = p_game_id
                  AND ga.event_id = v_event_id
            ) THEN
                RAISE EXCEPTION 'services.game_lucky_draw.draw.game_not_assigned';
            END IF;
        END IF;
    END IF;

    SELECT *
    INTO v_prize
    FROM public.lucky_draw_prizes AS lp
    WHERE lp.id = p_prize_id
      AND lp.game_id = p_game_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'services.game_lucky_draw.prize.not_found';
    END IF;

    v_effective_remaining := v_prize.remaining_quantity;

    IF p_revoke_winner_id IS NOT NULL THEN
        DELETE FROM public.lucky_draw_winners AS lw
        WHERE lw.id = p_revoke_winner_id
          AND lw.game_id = p_game_id
        RETURNING lw.id, lw.attendant_id, lw.prize_id
        INTO v_revoked_winner_id, v_revoked_attendant_id, v_revoked_prize_id;

        IF NOT FOUND THEN
            RAISE EXCEPTION 'services.game_lucky_draw.draw.winner_not_found';
        END IF;

        IF v_revoked_attendant_id = p_attendant_id THEN
            RAISE EXCEPTION 'services.game_lucky_draw.draw.draw_conflict';
        END IF;

        UPDATE public.lucky_draw_attendants AS la
        SET has_won = false,
            custom_metadata =
                CASE
                    WHEN la.custom_metadata IS NOT NULL AND jsonb_typeof(la.custom_metadata) = 'object'
                    THEN la.custom_metadata
                    ELSE '{}'::jsonb
                END || '{"is_absent_forfeited": true}'::jsonb
        WHERE la.id = v_revoked_attendant_id
          AND la.game_id = p_game_id;

        IF v_revoked_prize_id = p_prize_id THEN
            v_effective_remaining := LEAST(v_prize.total_quantity, v_prize.remaining_quantity + 1);
        ELSE
            UPDATE public.lucky_draw_prizes AS lp
            SET remaining_quantity = LEAST(lp.total_quantity, lp.remaining_quantity + 1)
            WHERE lp.id = v_revoked_prize_id
              AND lp.game_id = p_game_id;
        END IF;
    END IF;

    IF v_effective_remaining <= 0 THEN
        RAISE EXCEPTION 'services.game_lucky_draw.draw.prize_depleted';
    END IF;

    UPDATE public.lucky_draw_attendants AS la
    SET has_won = true
    WHERE la.id = p_attendant_id
      AND la.game_id = p_game_id
      AND COALESCE(la.is_checked_in, false) = true
      AND COALESCE(la.has_won, false) = false
      AND la.is_draw_eligible = true
      AND COALESCE(
          CASE
              WHEN la.custom_metadata IS NOT NULL AND jsonb_typeof(la.custom_metadata) = 'object'
              THEN (la.custom_metadata ->> 'is_absent_forfeited')::boolean
              ELSE false
          END,
          false
      ) = false
    RETURNING * INTO v_attendant;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'services.game_lucky_draw.draw.draw_conflict';
    END IF;

    UPDATE public.lucky_draw_prizes AS lp
    SET remaining_quantity = v_effective_remaining - 1
    WHERE lp.id = p_prize_id
      AND lp.game_id = p_game_id
    RETURNING * INTO v_updated_prize;

    INSERT INTO public.lucky_draw_winners (
        game_id,
        prize_id,
        attendant_id,
        drawn_by
    )
    VALUES (
        p_game_id,
        p_prize_id,
        p_attendant_id,
        v_caller_id
    )
    RETURNING * INTO v_winner;

    INSERT INTO public.logs (
        account_id,
        event_id,
        game_id,
        action_type,
        target_entity,
        target_id,
        metadata
    )
    VALUES (
        v_caller_id,
        v_event_id,
        p_game_id,
        'PRIZE_DRAWN',
        'lucky_draw_winners',
        v_winner.id::text,
        jsonb_build_object(
            'prize_id', v_updated_prize.id,
            'prize_name', v_updated_prize.name,
            'attendant_id', v_attendant.id,
            'ticket_code', v_attendant.ticket_code,
            'revoked_winner_id', v_revoked_winner_id
        )
    );

    RETURN jsonb_build_object(
        'winner', jsonb_build_object(
            'id', v_winner.id,
            'game_id', v_winner.game_id,
            'prize_id', v_winner.prize_id,
            'attendant_id', v_winner.attendant_id,
            'drawn_by', v_winner.drawn_by,
            'won_at', v_winner.won_at
        ),
        'attendant', jsonb_build_object(
            'id', v_attendant.id,
            'salutation', v_attendant.salutation,
            'full_name', v_attendant.full_name,
            'representative_salutation', v_attendant.representative_salutation,
            'representative', v_attendant.representative,
            'representative_phone', v_attendant.representative_phone,
            'ticket_code', v_attendant.ticket_code,
            'email', v_attendant.email,
            'phone', v_attendant.phone,
            'company_name', v_attendant.company_name,
            'department', v_attendant.department,
            'has_won', v_attendant.has_won,
            'is_draw_eligible', v_attendant.is_draw_eligible
        ),
        'prize', jsonb_build_object(
            'id', v_updated_prize.id,
            'game_id', v_updated_prize.game_id,
            'name', v_updated_prize.name,
            'description', v_updated_prize.description,
            'image_url', v_updated_prize.image_url,
            'tier_order', v_updated_prize.tier_order,
            'total_quantity', v_updated_prize.total_quantity,
            'remaining_quantity', v_updated_prize.remaining_quantity,
            'designated_attendant_ids', to_jsonb(v_updated_prize.designated_attendant_ids)
        ),
        'revokedWinnerRecordId', v_revoked_winner_id,
        'revokedAttendantId', v_revoked_attendant_id
    );
END;
$$;

-- Restrict SECURITY DEFINER RPC execution strictly to authenticated & service_role
REVOKE ALL ON FUNCTION public.check_in_attendant(uuid, public.check_in_method_type, text, text, uuid, text, boolean, text, boolean, text, boolean, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.check_in_attendant(uuid, public.check_in_method_type, text, text, uuid, text, boolean, text, boolean, text, boolean, text) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.get_lucky_draw_check_in_stats(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_lucky_draw_check_in_stats(uuid) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.update_attendant_representative(uuid, uuid, boolean, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.update_attendant_representative(uuid, uuid, boolean, text, text, text) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.commit_lucky_draw_winner(uuid, uuid, uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.commit_lucky_draw_winner(uuid, uuid, uuid, uuid) TO authenticated, service_role;

-- 3.2 Triggers
DROP TRIGGER IF EXISTS on_account_metadata_changed ON public.accounts;
CREATE TRIGGER on_account_metadata_changed
AFTER INSERT OR UPDATE OF role, company_id, is_active
ON public.accounts
FOR EACH ROW
EXECUTE PROCEDURE public.sync_account_metadata_to_auth();

DROP TRIGGER IF EXISTS enforce_guard_lucky_draw_attendant_update ON public.lucky_draw_attendants;
CREATE TRIGGER enforce_guard_lucky_draw_attendant_update
BEFORE UPDATE ON public.lucky_draw_attendants
FOR EACH ROW
EXECUTE FUNCTION public.enforce_guard_attendant_update();

DROP TRIGGER IF EXISTS enforce_anon_lucky_draw_attendant_update ON public.lucky_draw_attendants;
CREATE TRIGGER enforce_anon_lucky_draw_attendant_update
BEFORE UPDATE ON public.lucky_draw_attendants
FOR EACH ROW
EXECUTE FUNCTION public.enforce_anon_attendant_update();

-- 4. Row Level Security (InitPlan Optimization Across All 9 Tables; Preserves TO anon Policies!)
DO $$
DECLARE
    v_pol RECORD;
BEGIN
    FOR v_pol IN
        SELECT schemaname, tablename, policyname, roles
        FROM pg_policies
        WHERE schemaname = 'public'
          AND tablename IN (
              'accounts',
              'companies',
              'events',
              'games',
              'game_accounts',
              'lucky_draw_prizes',
              'lucky_draw_attendants',
              'lucky_draw_winners',
              'logs'
          )
          AND roles <> ARRAY['anon']::name[]
          AND policyname NOT IN (
              'Anon can view own attendant row by id',
              'Anon can update own personal info by id'
          )
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON %I.%I', v_pol.policyname, v_pol.schemaname, v_pol.tablename);
    END LOOP;
END;
$$;

-- 4.1 public.accounts
ALTER TABLE public.accounts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own account"
ON public.accounts
FOR SELECT
TO authenticated
USING ((SELECT auth.uid()) = id);

CREATE POLICY "Users can update own account"
ON public.accounts
FOR UPDATE
TO authenticated
USING ((SELECT auth.uid()) = id)
WITH CHECK ((SELECT auth.uid()) = id);

CREATE POLICY "SUPER_ADMIN can manage all accounts"
ON public.accounts
FOR ALL
TO authenticated
USING ((SELECT public.get_caller_role()) = 'SUPER_ADMIN')
WITH CHECK ((SELECT public.get_caller_role()) = 'SUPER_ADMIN');

CREATE POLICY "ADMINS can manage company accounts"
ON public.accounts
FOR ALL
TO authenticated
USING (
    (SELECT public.get_caller_role()) = 'ADMIN'
    AND company_id = (SELECT public.get_caller_company_id())
)
WITH CHECK (
    (SELECT public.get_caller_role()) = 'ADMIN'
    AND company_id = (SELECT public.get_caller_company_id())
);

-- 4.2 public.companies
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "SUPER_ADMIN can manage all companies"
ON public.companies
FOR ALL
TO authenticated
USING ((SELECT public.get_caller_role()) = 'SUPER_ADMIN')
WITH CHECK ((SELECT public.get_caller_role()) = 'SUPER_ADMIN');

CREATE POLICY "ADMIN can manage their own company"
ON public.companies
FOR ALL
TO authenticated
USING (
    (SELECT public.get_caller_role()) = 'ADMIN'
    AND id = (SELECT public.get_caller_company_id())
)
WITH CHECK (
    (SELECT public.get_caller_role()) = 'ADMIN'
    AND id = (SELECT public.get_caller_company_id())
);

-- 4.3 public.events
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "SUPER_ADMIN full access to events"
ON public.events
FOR ALL
TO authenticated
USING ((SELECT public.get_caller_role()) = 'SUPER_ADMIN')
WITH CHECK ((SELECT public.get_caller_role()) = 'SUPER_ADMIN');

CREATE POLICY "ADMIN full access to own company events"
ON public.events
FOR ALL
TO authenticated
USING (
    (SELECT public.get_caller_role()) = 'ADMIN'
    AND company_id = (SELECT public.get_caller_company_id())
)
WITH CHECK (
    (SELECT public.get_caller_role()) = 'ADMIN'
    AND company_id = (SELECT public.get_caller_company_id())
);

CREATE POLICY "Staff can view assigned events"
ON public.events
FOR SELECT
TO authenticated
USING (id IN (SELECT public.get_caller_assigned_event_ids()));

-- 4.4 public.games
ALTER TABLE public.games ENABLE ROW LEVEL SECURITY;

CREATE POLICY "SUPER_ADMIN can manage all games"
ON public.games
FOR ALL
TO authenticated
USING ((SELECT public.get_caller_role()) = 'SUPER_ADMIN')
WITH CHECK ((SELECT public.get_caller_role()) = 'SUPER_ADMIN');

CREATE POLICY "ADMINS can manage company games"
ON public.games
FOR ALL
TO authenticated
USING (
    (SELECT public.get_caller_role()) = 'ADMIN'
    AND event_id IN (SELECT public.get_caller_company_event_ids())
)
WITH CHECK (
    (SELECT public.get_caller_role()) = 'ADMIN'
    AND event_id IN (SELECT public.get_caller_company_event_ids())
);

CREATE POLICY "Staff can view assigned games"
ON public.games
FOR SELECT
TO authenticated
USING (id IN (SELECT public.get_caller_assigned_game_ids()));

-- 4.5 public.game_accounts
ALTER TABLE public.game_accounts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "SUPER_ADMIN can manage all game_accounts"
ON public.game_accounts
FOR ALL
TO authenticated
USING ((SELECT public.get_caller_role()) = 'SUPER_ADMIN')
WITH CHECK ((SELECT public.get_caller_role()) = 'SUPER_ADMIN');

CREATE POLICY "ADMINS can manage company game_accounts"
ON public.game_accounts
FOR ALL
TO authenticated
USING (
    (SELECT public.get_caller_role()) = 'ADMIN'
    AND event_id IN (SELECT public.get_caller_company_event_ids())
)
WITH CHECK (
    (SELECT public.get_caller_role()) = 'ADMIN'
    AND event_id IN (SELECT public.get_caller_company_event_ids())
);

CREATE POLICY "Staff can view own assignments"
ON public.game_accounts
FOR SELECT
TO authenticated
USING (account_id = (SELECT auth.uid()));

-- 4.6 public.lucky_draw_prizes
ALTER TABLE public.lucky_draw_prizes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "SUPER_ADMIN can manage all lucky_draw_prizes"
ON public.lucky_draw_prizes
FOR ALL
TO authenticated
USING ((SELECT public.get_caller_role()) = 'SUPER_ADMIN')
WITH CHECK ((SELECT public.get_caller_role()) = 'SUPER_ADMIN');

CREATE POLICY "ADMINS can manage company lucky_draw_prizes"
ON public.lucky_draw_prizes
FOR ALL
TO authenticated
USING (
    (SELECT public.get_caller_role()) = 'ADMIN'
    AND game_id IN (SELECT public.get_caller_company_game_ids())
)
WITH CHECK (
    (SELECT public.get_caller_role()) = 'ADMIN'
    AND game_id IN (SELECT public.get_caller_company_game_ids())
);

CREATE POLICY "Staff can view assigned game prizes"
ON public.lucky_draw_prizes
FOR SELECT
TO authenticated
USING (game_id IN (SELECT public.get_caller_assigned_game_ids()));

-- 4.7 public.lucky_draw_attendants (Anon policies are untouched & ensured below)
ALTER TABLE public.lucky_draw_attendants ENABLE ROW LEVEL SECURITY;

CREATE POLICY "SUPER_ADMIN can manage all lucky_draw_attendants"
ON public.lucky_draw_attendants
FOR ALL
TO authenticated
USING ((SELECT public.get_caller_role()) = 'SUPER_ADMIN')
WITH CHECK ((SELECT public.get_caller_role()) = 'SUPER_ADMIN');

CREATE POLICY "ADMINS can manage company lucky_draw_attendants"
ON public.lucky_draw_attendants
FOR ALL
TO authenticated
USING (
    (SELECT public.get_caller_role()) = 'ADMIN'
    AND game_id IN (SELECT public.get_caller_company_game_ids())
)
WITH CHECK (
    (SELECT public.get_caller_role()) = 'ADMIN'
    AND game_id IN (SELECT public.get_caller_company_game_ids())
);

CREATE POLICY "Staff can view assigned game attendants"
ON public.lucky_draw_attendants
FOR SELECT
TO authenticated
USING (game_id IN (SELECT public.get_caller_assigned_game_ids()));

CREATE POLICY "FIELD_STAFF can update assigned game attendants"
ON public.lucky_draw_attendants
FOR UPDATE
TO authenticated
USING (
    (SELECT public.get_caller_role()) = 'FIELD_STAFF'
    AND game_id IN (SELECT public.get_caller_assigned_game_ids())
)
WITH CHECK (
    (SELECT public.get_caller_role()) = 'FIELD_STAFF'
    AND game_id IN (SELECT public.get_caller_assigned_game_ids())
);

CREATE POLICY "GUARD can update assigned game attendants representative"
ON public.lucky_draw_attendants
FOR UPDATE
TO authenticated
USING (
    (SELECT public.get_caller_role()) = 'GUARD'
    AND game_id IN (SELECT public.get_caller_assigned_game_ids())
)
WITH CHECK (
    (SELECT public.get_caller_role()) = 'GUARD'
    AND game_id IN (SELECT public.get_caller_assigned_game_ids())
);

-- Ensure anon self-service policies exist if applied to a fresh schema
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_policies
        WHERE schemaname = 'public'
          AND tablename = 'lucky_draw_attendants'
          AND policyname = 'Anon can view own attendant row by id'
    ) THEN
        CREATE POLICY "Anon can view own attendant row by id"
        ON public.lucky_draw_attendants
        FOR SELECT
        TO anon
        USING (
            id = (SELECT NULLIF(current_setting('request.headers', true)::json ->> 'x-attendant-id', '')::uuid)
        );
    END IF;

    IF NOT EXISTS (
        SELECT 1
        FROM pg_policies
        WHERE schemaname = 'public'
          AND tablename = 'lucky_draw_attendants'
          AND policyname = 'Anon can update own personal info by id'
    ) THEN
        CREATE POLICY "Anon can update own personal info by id"
        ON public.lucky_draw_attendants
        FOR UPDATE
        TO anon
        USING (
            id = (SELECT NULLIF(current_setting('request.headers', true)::json ->> 'x-attendant-id', '')::uuid)
        )
        WITH CHECK (
            id = (SELECT NULLIF(current_setting('request.headers', true)::json ->> 'x-attendant-id', '')::uuid)
        );
    END IF;
END;
$$;

-- 4.8 public.lucky_draw_winners
ALTER TABLE public.lucky_draw_winners ENABLE ROW LEVEL SECURITY;

CREATE POLICY "SUPER_ADMIN can manage all lucky_draw_winners"
ON public.lucky_draw_winners
FOR ALL
TO authenticated
USING ((SELECT public.get_caller_role()) = 'SUPER_ADMIN')
WITH CHECK ((SELECT public.get_caller_role()) = 'SUPER_ADMIN');

CREATE POLICY "ADMINS can view company lucky_draw_winners"
ON public.lucky_draw_winners
FOR SELECT
TO authenticated
USING (
    (SELECT public.get_caller_role()) = 'ADMIN'
    AND game_id IN (SELECT public.get_caller_company_game_ids())
);

CREATE POLICY "Staff can view assigned game winners"
ON public.lucky_draw_winners
FOR SELECT
TO authenticated
USING (game_id IN (SELECT public.get_caller_assigned_game_ids()));

CREATE POLICY "Staff can insert winners for assigned games"
ON public.lucky_draw_winners
FOR INSERT
TO authenticated
WITH CHECK (game_id IN (SELECT public.get_caller_assigned_game_ids()));

-- 4.9 public.logs
ALTER TABLE public.logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "SUPER_ADMIN can view all logs"
ON public.logs
FOR SELECT
TO authenticated
USING ((SELECT public.get_caller_role()) = 'SUPER_ADMIN');

CREATE POLICY "ADMINS can view company logs"
ON public.logs
FOR SELECT
TO authenticated
USING (
    (SELECT public.get_caller_role()) = 'ADMIN'
    AND (
        event_id IN (SELECT public.get_caller_company_event_ids())
        OR account_id IN (SELECT public.get_caller_company_account_ids())
    )
);

CREATE POLICY "Users can insert own logs"
ON public.logs
FOR INSERT
TO authenticated
WITH CHECK (account_id = (SELECT auth.uid()));

-- 5. Indexes
-- Drop redundant prefix index on game_accounts (covered by idx_game_accounts_user_assignments)
DROP INDEX IF EXISTS public.idx_game_accounts_account_id;

-- Drop unused GIN indexes on public.logs that caused 126 ms fastupdate flush spikes on check-in log inserts
DROP INDEX IF EXISTS public.idx_logs_metadata_gin;
DROP INDEX IF EXISTS public.idx_logs_search_trgm;

-- Ensure core lookup & GIN search indexes exist
CREATE INDEX IF NOT EXISTS idx_lucky_draw_attendants_game_search
    ON public.lucky_draw_attendants
    USING GIN (game_id, search_text gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_lucky_draw_attendants_live_game
    ON public.lucky_draw_attendants (game_id, is_checked_in, has_won);

CREATE INDEX IF NOT EXISTS idx_logs_target_entity_id_created
    ON public.logs (target_entity, target_id, created_at DESC);

COMMIT;
