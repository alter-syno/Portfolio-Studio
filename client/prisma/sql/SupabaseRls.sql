-- Supabase Row-Level Security (RLS) for Isolated portfolio_auth Schema
-- Protects all admin auth & RBAC tables without touching existing public tables.

REVOKE ALL ON SCHEMA portfolio_auth FROM anon, authenticated;
GRANT USAGE ON SCHEMA portfolio_auth TO service_role;

ALTER TABLE portfolio_auth.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE portfolio_auth.permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE portfolio_auth.role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE portfolio_auth.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE portfolio_auth.accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE portfolio_auth.sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE portfolio_auth.audit_logs ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON portfolio_auth.roles FROM anon, authenticated;
REVOKE ALL ON portfolio_auth.permissions FROM anon, authenticated;
REVOKE ALL ON portfolio_auth.role_permissions FROM anon, authenticated;
REVOKE ALL ON portfolio_auth.admin_users FROM anon, authenticated;
REVOKE ALL ON portfolio_auth.accounts FROM anon, authenticated;
REVOKE ALL ON portfolio_auth.sessions FROM anon, authenticated;
REVOKE ALL ON portfolio_auth.audit_logs FROM anon, authenticated;

GRANT ALL ON ALL TABLES IN SCHEMA portfolio_auth TO service_role;

DROP POLICY IF EXISTS "service_role_full_roles" ON portfolio_auth.roles;
DROP POLICY IF EXISTS "service_role_full_permissions" ON portfolio_auth.permissions;
DROP POLICY IF EXISTS "service_role_full_role_permissions" ON portfolio_auth.role_permissions;
DROP POLICY IF EXISTS "service_role_full_admin_users" ON portfolio_auth.admin_users;
DROP POLICY IF EXISTS "service_role_full_accounts" ON portfolio_auth.accounts;
DROP POLICY IF EXISTS "service_role_full_sessions" ON portfolio_auth.sessions;
DROP POLICY IF EXISTS "service_role_full_audit_logs" ON portfolio_auth.audit_logs;
DROP POLICY IF EXISTS "admin_self_read" ON portfolio_auth.admin_users;
DROP POLICY IF EXISTS "admin_self_audit_read" ON portfolio_auth.audit_logs;

CREATE POLICY "service_role_full_roles"
  ON portfolio_auth.roles FOR ALL
  TO service_role
  USING (true) WITH CHECK (true);

CREATE POLICY "service_role_full_permissions"
  ON portfolio_auth.permissions FOR ALL
  TO service_role
  USING (true) WITH CHECK (true);

CREATE POLICY "service_role_full_role_permissions"
  ON portfolio_auth.role_permissions FOR ALL
  TO service_role
  USING (true) WITH CHECK (true);

CREATE POLICY "service_role_full_admin_users"
  ON portfolio_auth.admin_users FOR ALL
  TO service_role
  USING (true) WITH CHECK (true);

CREATE POLICY "service_role_full_accounts"
  ON portfolio_auth.accounts FOR ALL
  TO service_role
  USING (true) WITH CHECK (true);

CREATE POLICY "service_role_full_sessions"
  ON portfolio_auth.sessions FOR ALL
  TO service_role
  USING (true) WITH CHECK (true);

CREATE POLICY "service_role_full_audit_logs"
  ON portfolio_auth.audit_logs FOR ALL
  TO service_role
  USING (true) WITH CHECK (true);

CREATE POLICY "admin_self_read"
  ON portfolio_auth.admin_users FOR SELECT
  TO authenticated
  USING (
    id::text = COALESCE(current_setting('app.current_admin_id', true), auth.uid()::text)
    AND is_active = true
  );

CREATE POLICY "admin_self_audit_read"
  ON portfolio_auth.audit_logs FOR SELECT
  TO authenticated
  USING (
    admin_user_id::text = COALESCE(current_setting('app.current_admin_id', true), auth.uid()::text)
  );
