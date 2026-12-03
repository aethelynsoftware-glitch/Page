-- The migration runner commits this file and its schema_migrations record together.
CREATE TABLE admin_users (
    id uuid PRIMARY KEY,
    email text NOT NULL UNIQUE CHECK (email = lower(btrim(email)) AND length(email) BETWEEN 3 AND 254),
    password_hash text NOT NULL CHECK (password_hash ~ '^\$2[aby]\$(1[2-9]|2[0-9]|3[01])\$[./A-Za-z0-9]{53}$'),
    totp_secret_encrypted text,
    totp_last_step bigint CHECK (totp_last_step IS NULL OR (totp_last_step >= 0 AND totp_secret_encrypted IS NOT NULL))
);

CREATE TABLE admin_sessions (
    id uuid PRIMARY KEY,
    admin_id uuid NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
    expires_at timestamptz NOT NULL,
    revoked_at timestamptz
);
CREATE INDEX admin_sessions_active_by_admin ON admin_sessions (admin_id) WHERE revoked_at IS NULL;

CREATE TABLE refresh_tokens (
    token_hash text PRIMARY KEY CHECK (token_hash ~ '^[A-Za-z0-9_-]{43}$'),
    session_id uuid NOT NULL REFERENCES admin_sessions(id) ON DELETE CASCADE,
    expires_at timestamptz NOT NULL,
    used_at timestamptz
);
CREATE INDEX refresh_tokens_by_session ON refresh_tokens (session_id);

CREATE TABLE admin_login_limits (
    scope text NOT NULL CHECK (scope IN ('ip', 'account')),
    key_hash text NOT NULL CHECK (key_hash ~ '^[A-Za-z0-9_-]{43}$'),
    attempts integer NOT NULL CHECK (attempts >= 0 AND (scope = 'account' OR attempts > 0)),
    window_started_at timestamptz NOT NULL,
    blocked_until timestamptz,
    PRIMARY KEY (scope, key_hash)
);

CREATE TABLE admin_audit_logs (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    admin_id uuid REFERENCES admin_users(id) ON DELETE SET NULL,
    action text NOT NULL CHECK (action <> ''),
    ip_hash text NOT NULL CHECK (ip_hash ~ '^[A-Za-z0-9_-]{43}$'),
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX admin_audit_logs_recent ON admin_audit_logs (created_at DESC, id DESC);

ALTER TABLE inquiries
    ADD COLUMN status text NOT NULL DEFAULT 'new'
        CHECK (status IN ('new', 'contacted', 'quoting', 'won', 'discarded')),
    ADD COLUMN priority text NOT NULL DEFAULT 'normal'
        CHECK (priority IN ('low', 'normal', 'high')),
    ADD COLUMN notes text NOT NULL DEFAULT '',
    ADD COLUMN phone varchar(32),
    ADD COLUMN updated_at timestamptz;
UPDATE inquiries SET updated_at = created_at;
ALTER TABLE inquiries
    ALTER COLUMN updated_at SET DEFAULT now(),
    ALTER COLUMN updated_at SET NOT NULL;

ALTER TABLE case_studies ADD COLUMN is_published boolean NOT NULL DEFAULT true;
ALTER TABLE case_studies ALTER COLUMN is_published SET DEFAULT false;
