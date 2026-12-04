-- 3.1 Functions
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_full_name TEXT;
    v_avatar_url TEXT;
BEGIN
    v_full_name := COALESCE(
        NULLIF(TRIM(NEW.raw_user_meta_data ->> 'full_name'), ''),
        NULLIF(SPLIT_PART(COALESCE(NEW.email, ''), '@', 1), ''),
        'User'
    );

    v_avatar_url := NULLIF(TRIM(NEW.raw_user_meta_data ->> 'avatar_url'), '');

    IF (NEW.raw_user_meta_data ->> 'role') = 'super_admin' THEN
        INSERT INTO public.account (id, email, full_name, role, avatar_url)
        VALUES (NEW.id, NEW.email, v_full_name, 'super_admin', v_avatar_url)
        ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email;
    ELSIF (NEW.raw_user_meta_data ->> 'role') = 'leader' THEN
        INSERT INTO public.account (id, email, full_name, role, avatar_url)
        VALUES (NEW.id, NEW.email, v_full_name, 'leader', v_avatar_url)
        ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email;
    ELSE
        INSERT INTO public.account (id, email, full_name, role, avatar_url)
        VALUES (NEW.id, NEW.email, v_full_name, 'member', v_avatar_url)
        ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email;
    END IF;

    RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.handle_auth_user_updated()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    UPDATE public.account
    SET email = NEW.email
    WHERE id = NEW.id;

    RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.sync_account_metadata_to_auth()
RETURNS TRIGGER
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
            'is_active', NEW.is_active
        )
    WHERE id = NEW.id;

    RETURN NEW;
END;
$$;

-- 3.2 Triggers
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE PROCEDURE public.handle_new_auth_user();

DROP TRIGGER IF EXISTS on_auth_user_updated ON auth.users;
CREATE TRIGGER on_auth_user_updated
    AFTER UPDATE OF email ON auth.users
    FOR EACH ROW
    WHEN (OLD.email IS DISTINCT FROM NEW.email)
    EXECUTE PROCEDURE public.handle_auth_user_updated();
