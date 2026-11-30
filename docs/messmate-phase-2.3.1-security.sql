BEGIN;

-- Keep the existing row-level policies, but replace table-wide profile reads
-- with grants for non-sensitive directory fields only.
REVOKE ALL ON TABLE public.profiles FROM authenticated, anon;
GRANT SELECT (
  id,
  full_name,
  avatar_path,
  room_no,
  hostel_block,
  roll_no,
  dietary_pref,
  created_at,
  updated_at
) ON TABLE public.profiles TO authenticated;

-- Reset the reviewed application-table grants to the operations already
-- allowed by their RLS policies. No anonymous access is required.
REVOKE ALL ON TABLE public.hostels, public.hostel_memberships, public.service_sessions,
  public.menu_items, public.meal_selections FROM authenticated, anon;
GRANT SELECT, UPDATE ON TABLE public.hostels TO authenticated;
GRANT SELECT ON TABLE public.hostel_memberships TO authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.service_sessions TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.menu_items TO authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.meal_selections TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.profiles, public.hostels,
  public.hostel_memberships, public.service_sessions, public.menu_items,
  public.meal_selections TO service_role;

-- A user may read their own contact and deposit details, but no client can
-- query these columns directly from the profiles table.
CREATE OR REPLACE FUNCTION public.get_my_private_profile()
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT pg_catalog.jsonb_build_object(
    'email', p.email,
    'phone', p.phone,
    'monthly_deposit', p.monthly_deposit
  )
  FROM public.profiles AS p
  WHERE p.id = (SELECT auth.uid());
$$;

REVOKE ALL ON FUNCTION public.get_my_private_profile() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_my_private_profile() TO authenticated;

-- Only owners and managers for the supplied hostel can read its billing inputs.
-- Contact fields are deliberately excluded; kitchen staff and residents cannot
-- execute this function successfully.
CREATE OR REPLACE FUNCTION public.get_hostel_billing_profiles(p_hostel_id uuid)
RETURNS TABLE (
  user_id uuid,
  full_name text,
  room_no text,
  hostel_block text,
  monthly_deposit integer
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT p.id, p.full_name, p.room_no, p.hostel_block, p.monthly_deposit
  FROM public.profiles AS p
  JOIN public.hostel_memberships AS hm
    ON hm.user_id = p.id
   AND hm.hostel_id = p_hostel_id
   AND hm.status = 'active'
  WHERE private.has_hostel_role(
    p_hostel_id,
    ARRAY['owner', 'manager']::public.hostel_role[]
  );
$$;

REVOKE ALL ON FUNCTION public.get_hostel_billing_profiles(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_hostel_billing_profiles(uuid) TO authenticated;

-- Private server-side invitation audit/rate-limit records. RLS is enabled and
-- only the service role has SQL privileges; the service key stays server-side.
CREATE TABLE IF NOT EXISTS public.hostel_invite_audit (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  hostel_id uuid NOT NULL REFERENCES public.hostels(id) ON DELETE CASCADE,
  inviter_user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  invitee_email text NOT NULL,
  assigned_role public.hostel_role NOT NULL,
  status text NOT NULL CHECK (status IN ('processing', 'sent', 'failed', 'accepted')),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.hostel_invite_audit ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.hostel_invite_audit FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.hostel_invite_audit TO service_role;
CREATE INDEX IF NOT EXISTS hostel_invite_audit_inviter_recent_idx
  ON public.hostel_invite_audit (hostel_id, inviter_user_id, created_at DESC);

-- Atomically claim one of at most 10 invite attempts per owner/hostel/hour.
-- Serializing claims prevents concurrent requests from bypassing the limit.
CREATE OR REPLACE FUNCTION public.claim_hostel_invite_slot(
  p_hostel_id uuid,
  p_inviter_user_id uuid,
  p_invitee_email text,
  p_assigned_role public.hostel_role
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  recent_count integer;
  audit_id uuid;
BEGIN
  PERFORM pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(p_hostel_id::text || ':' || p_inviter_user_id::text, 0)
  );

  SELECT count(*)::integer
    INTO recent_count
    FROM public.hostel_invite_audit AS a
   WHERE a.hostel_id = p_hostel_id
     AND a.inviter_user_id = p_inviter_user_id
     AND a.created_at > pg_catalog.now() - interval '1 hour'
     AND a.status IN ('processing', 'sent', 'failed');

  IF recent_count >= 10 THEN
    RETURN NULL;
  END IF;

  INSERT INTO public.hostel_invite_audit (
    hostel_id, inviter_user_id, invitee_email, assigned_role, status
  ) VALUES (
    p_hostel_id, p_inviter_user_id, p_invitee_email, p_assigned_role, 'processing'
  ) RETURNING id INTO audit_id;

  RETURN audit_id;
END;
$$;

REVOKE ALL ON FUNCTION public.claim_hostel_invite_slot(uuid, uuid, text, public.hostel_role) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_hostel_invite_slot(uuid, uuid, text, public.hostel_role) TO service_role;

COMMIT;
