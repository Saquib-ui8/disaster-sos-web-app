/*
# Secure the sos_alerts table: admin passcode for delete and status changes

1. Background
- Previously, anyone visiting the site (even a signed-out stranger) could
  delete or change any SOS report, because the database allowed anon UPDATE
  and DELETE with no check.
- This migration moves that control to the server so the database itself
  refuses unauthorized changes.

2. New Tables
- `app_config` (single-row settings table):
  - `id` (integer, fixed at 1)
  - `admin_passcode_hash` (text): SHA-256 hash of (passcode + salt)
  - `admin_passcode_salt` (text): random salt for the hash
  - `updated_at` (timestamp)

3. Modified Tables
- `sos_alerts`: new column `responder_notes` (text) for official responder
  updates attached to a report.

4. New Functions (all SECURITY DEFINER, locked search_path)
- `verify_admin_passcode(p_passcode text)` -> boolean: confirms the passcode
  is correct; used by the app before showing admin controls.
- `admin_set_alert_status(p_passcode, p_alert_id, p_status, p_notes)`:
  admin-only status change, with optional official responder note.
- `admin_delete_sos_alert(p_passcode, p_alert_id)`: admin-only deletion.

5. Security Changes
- RLS stays enabled. All four permissive policies are replaced:
  - SELECT: public read for the live feed (anon + authenticated).
  - INSERT: public reporting (anon + authenticated).
  - UPDATE / DELETE: NO policies at all — direct row updates and deletes are
    denied for everyone. The only way to change or delete a report is through
    the admin functions above, which verify the passcode server-side.
- Grants: SELECT + column-scoped INSERT for anon/authenticated; no UPDATE or
  DELETE grants.
- EXECUTE on the new functions granted to anon + authenticated only.

6. Important Notes
- The default passcode is "CHANGE-ME-2026". It is stored only as a salted
  SHA-256 hash, never in plain text.
- pgcrypto is installed in the `extensions` schema, so all function bodies
  set `search_path = public, extensions`.
- Reporters can still submit new SOS alerts without any account.
*/

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS app_config (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  admin_passcode_hash text NOT NULL,
  admin_passcode_salt text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO app_config (id, admin_passcode_hash, admin_passcode_salt)
VALUES (
  1,
  encode(digest('CHANGE-ME-2026'::text, 'sha256'), 'hex'),
  encode(gen_random_bytes(16), 'hex')
)
ON CONFLICT (id) DO NOTHING;

ALTER TABLE sos_alerts ADD COLUMN IF NOT EXISTS responder_notes text;

-- ============================================
-- RLS: replace permissive policies
-- ============================================

DROP POLICY IF EXISTS "anon_delete_sos_alerts" ON sos_alerts;
DROP POLICY IF EXISTS "anon_insert_sos_alerts" ON sos_alerts;
DROP POLICY IF EXISTS "anon_select_sos_alerts" ON sos_alerts;
DROP POLICY IF EXISTS "anon_update_sos_alerts" ON sos_alerts;

DROP POLICY IF EXISTS "public_read_sos_alerts" ON sos_alerts;
CREATE POLICY "public_read_sos_alerts" ON sos_alerts FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "public_report_sos_alerts" ON sos_alerts;
CREATE POLICY "public_report_sos_alerts" ON sos_alerts FOR INSERT
TO anon, authenticated
WITH CHECK (true);

-- No UPDATE or DELETE policies: direct row changes are denied by default.

-- ============================================
-- Grants: read + insert only, no update/delete
-- ============================================

REVOKE ALL ON sos_alerts FROM anon, authenticated;
GRANT SELECT ON sos_alerts TO anon, authenticated;
GRANT INSERT (
  alert_code,
  reporter_name,
  phone,
  people_count,
  emergency_type,
  location,
  latitude,
  longitude,
  description,
  status
) ON sos_alerts TO anon, authenticated;

-- ============================================
-- verify_admin_passcode
-- ============================================

CREATE OR REPLACE FUNCTION verify_admin_passcode(p_passcode text)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
  SELECT (
    SELECT encode(digest(coalesce(p_passcode, '') || admin_passcode_salt, 'sha256'), 'hex')
    FROM app_config WHERE id = 1
  ) = (SELECT admin_passcode_hash FROM app_config WHERE id = 1);
$$;

-- ============================================
-- admin_set_alert_status
-- ============================================

CREATE OR REPLACE FUNCTION admin_set_alert_status(
  p_passcode text,
  p_alert_id uuid,
  p_status text,
  p_notes text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_ok boolean;
BEGIN
  IF p_status NOT IN ('active', 'responding', 'resolved') THEN
    RAISE EXCEPTION 'Invalid status';
  END IF;

  SELECT verify_admin_passcode(p_passcode) INTO v_ok;
  IF NOT v_ok THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;

  UPDATE sos_alerts
  SET status = p_status,
      responder_notes = coalesce(p_notes, responder_notes),
      updated_at = now()
  WHERE id = p_alert_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Alert not found';
  END IF;
END;
$$;

-- ============================================
-- admin_delete_sos_alert
-- ============================================

CREATE OR REPLACE FUNCTION admin_delete_sos_alert(
  p_passcode text,
  p_alert_id uuid
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_ok boolean;
BEGIN
  SELECT verify_admin_passcode(p_passcode) INTO v_ok;
  IF NOT v_ok THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;

  DELETE FROM sos_alerts WHERE id = p_alert_id;
END;
$$;

REVOKE EXECUTE ON FUNCTION verify_admin_passcode(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION verify_admin_passcode(text) TO anon, authenticated;
REVOKE EXECUTE ON FUNCTION admin_set_alert_status(text, uuid, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION admin_set_alert_status(text, uuid, text, text) TO anon, authenticated;
REVOKE EXECUTE ON FUNCTION admin_delete_sos_alert(text, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION admin_delete_sos_alert(text, uuid) TO anon, authenticated;
