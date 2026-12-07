-- Optional migration for private Supabase Realtime Broadcast channels
-- Enable by running this SQL in Supabase and setting NEXT_PUBLIC_REALTIME_PRIVATE_CHANNELS=true

-- 4. Row Level Security on realtime.messages (Broadcast receive authorization)
DROP POLICY IF EXISTS "super_admin can listen to all workflow channels" ON realtime.messages;
CREATE POLICY "super_admin can listen to all workflow channels" ON realtime.messages
    FOR SELECT TO authenticated
    USING (
        extension = 'broadcast'
        AND public.is_super_admin()
    );

DROP POLICY IF EXISTS "Leaders can listen to assigned team channels" ON realtime.messages;
CREATE POLICY "Leaders can listen to assigned team channels" ON realtime.messages
    FOR SELECT TO authenticated
    USING (
        extension = 'broadcast'
        AND public.get_my_role() = 'leader'::public.account_role
        AND topic LIKE 'wf-team-%'
        AND public.is_assigned_to_team(SUBSTRING(topic FROM 9)::UUID)
    );

DROP POLICY IF EXISTS "Members can listen strictly to own channel" ON realtime.messages;
CREATE POLICY "Members can listen strictly to own channel" ON realtime.messages
    FOR SELECT TO authenticated
    USING (
        extension = 'broadcast'
        AND topic = ('wf-member-' || auth.uid()::TEXT)
    );
