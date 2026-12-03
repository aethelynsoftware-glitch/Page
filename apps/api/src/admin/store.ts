import { randomUUID } from "node:crypto";
import type { Pool, PoolClient } from "pg";
import { SESSION_SECONDS } from "./crypto.js";

export interface AdminUser {
    id: string;
    email: string;
    password_hash: string;
    totp_secret_encrypted: string | null;
}

export interface AdminSession {
    id: string;
    admin_id: string;
    email: string;
    expires_at: Date;
}

export interface RefreshSession extends AdminSession {
    used_at: Date | null;
}

export async function transaction<T>(pool: Pool, run: (client: PoolClient) => Promise<T>): Promise<T> {
    const client = await pool.connect();
    let discardConnection = false;
    try {
        await client.query("BEGIN");
        const result = await run(client);
        await client.query("COMMIT");
        return result;
    } catch (error) {
        try {
            await client.query("ROLLBACK");
        } catch {
            discardConnection = true;
        }
        throw error;
    } finally {
        client.release(discardConnection);
    }
}

export async function audit(pool: Pool | PoolClient, action: string, adminId: string | null, ipHash: string) {
    await pool.query("INSERT INTO admin_audit_logs (action, admin_id, ip_hash) VALUES ($1, $2, $3)",
        [action, adminId, ipHash]);
}

export async function reserveIpAttempt(pool: Pool, ipHash: string) {
    const { rows } = await pool.query<{ attempts: number; retry_after: number }>(`
        INSERT INTO admin_login_limits AS limits (scope, key_hash, attempts, window_started_at)
        VALUES ('ip', $1, 1, CURRENT_TIMESTAMP)
        ON CONFLICT (scope, key_hash) DO UPDATE SET
            attempts = CASE WHEN limits.window_started_at <= CURRENT_TIMESTAMP - interval '15 minutes'
                THEN 1 ELSE LEAST(limits.attempts + 1, 6) END,
            window_started_at = CASE WHEN limits.window_started_at <= CURRENT_TIMESTAMP - interval '15 minutes'
                THEN CURRENT_TIMESTAMP ELSE limits.window_started_at END
        RETURNING attempts,
            GREATEST(1, ceil(extract(epoch FROM window_started_at + interval '15 minutes' - CURRENT_TIMESTAMP)))::int AS retry_after
    `, [ipHash]);
    const entry = rows[0];
    if (!entry) throw new Error("IP rate limit failed to return a result");
    return entry.attempts > 5 ? entry.retry_after : 0;
}

export async function lockAccountLimit(client: PoolClient, key: string) {
    await client.query(`
        INSERT INTO admin_login_limits (scope, key_hash, attempts, window_started_at)
        VALUES ('account', $1, 0, CURRENT_TIMESTAMP) ON CONFLICT (scope, key_hash) DO NOTHING
    `, [key]);
    const { rows } = await client.query<{ attempts: number; retry_after: number }>(`
        SELECT CASE WHEN window_started_at <= CURRENT_TIMESTAMP - interval '24 hours' THEN 0 ELSE attempts END AS attempts,
            GREATEST(0, ceil(extract(epoch FROM blocked_until - CURRENT_TIMESTAMP)))::int AS retry_after
        FROM admin_login_limits WHERE scope = 'account' AND key_hash = $1 FOR UPDATE
    `, [key]);
    const current = rows[0];
    if (!current) throw new Error("Account rate limit failed to return a result");
    return current;
}

export async function recordAccountFailure(client: PoolClient, key: string, attempts: number) {
    const nextAttempts = Math.min(attempts + 1, 11);
    const blockMinutes = nextAttempts < 5 ? 0 : Math.min(60, 2 ** (nextAttempts - 5));
    await client.query(`
        UPDATE admin_login_limits SET attempts = $2, window_started_at = CURRENT_TIMESTAMP,
            blocked_until = CURRENT_TIMESTAMP + ($3::int * interval '1 minute')
        WHERE scope = 'account' AND key_hash = $1
    `, [key, nextAttempts, blockMinutes]);
}

export async function resetAccountLimit(client: PoolClient, key: string) {
    await client.query("DELETE FROM admin_login_limits WHERE scope = 'account' AND key_hash = $1", [key]);
}

export async function findAdminForLogin(client: PoolClient, email: string) {
    const { rows } = await client.query<AdminUser>(`
        SELECT id, email, password_hash, totp_secret_encrypted FROM admin_users WHERE email = $1 FOR UPDATE
    `, [email]);
    return rows[0];
}

export async function consumeTotpStep(client: PoolClient, adminId: string, step: number) {
    const result = await client.query(`
        UPDATE admin_users SET totp_last_step = $2
        WHERE id = $1 AND (totp_last_step IS NULL OR totp_last_step < $2)
    `, [adminId, step]);
    return result.rowCount === 1;
}

export async function createSession(client: PoolClient, admin: AdminUser, tokenHash: string) {
    const id = randomUUID();
    const { rows } = await client.query<{ expires_at: Date }>(`
        INSERT INTO admin_sessions (id, admin_id, expires_at)
        VALUES ($1, $2, CURRENT_TIMESTAMP + ($3::int * interval '1 second')) RETURNING expires_at
    `, [id, admin.id, SESSION_SECONDS]);
    const session = rows[0];
    if (!session) throw new Error("Session creation failed to return an expiration time");
    await insertRefresh(client, id, tokenHash, session.expires_at);
    return { id, admin_id: admin.id, email: admin.email, expires_at: session.expires_at };
}

export async function findSession(pool: Pool, sessionId: string, adminId: string) {
    const { rows } = await pool.query<AdminSession>(`
        SELECT s.id, s.admin_id, u.email, s.expires_at
        FROM admin_sessions s JOIN admin_users u ON u.id = s.admin_id
        WHERE s.id = $1 AND s.admin_id = $2 AND s.revoked_at IS NULL AND s.expires_at > CURRENT_TIMESTAMP
    `, [sessionId, adminId]);
    return rows[0];
}

export async function findRefresh(pool: Pool | PoolClient, tokenHash: string) {
    const { rows } = await pool.query<RefreshSession>(`
        SELECT s.id, s.admin_id, u.email, s.expires_at, r.used_at
        FROM refresh_tokens r JOIN admin_sessions s ON s.id = r.session_id
        JOIN admin_users u ON u.id = s.admin_id
        WHERE r.token_hash = $1 AND r.expires_at > statement_timestamp()
            AND s.revoked_at IS NULL AND s.expires_at > statement_timestamp()
    `, [tokenHash]);
    return rows[0];
}

export async function lockRefreshSession(client: PoolClient, tokenHash: string) {
    await client.query(`
        SELECT s.id FROM admin_sessions s JOIN refresh_tokens r ON s.id = r.session_id
        WHERE r.token_hash = $1 FOR UPDATE OF s
    `, [tokenHash]);
    // Read again after obtaining the session lock so rotations under contention see committed token state.
    return findRefresh(client, tokenHash);
}

async function insertRefresh(client: PoolClient, sessionId: string, tokenHash: string, expiresAt: Date) {
    await client.query("INSERT INTO refresh_tokens (token_hash, session_id, expires_at) VALUES ($1, $2, $3)",
        [tokenHash, sessionId, expiresAt]);
}

export async function rotateRefresh(client: PoolClient, current: RefreshSession, tokenHash: string, nextHash: string) {
    await client.query("UPDATE refresh_tokens SET used_at = CURRENT_TIMESTAMP WHERE token_hash = $1", [tokenHash]);
    await insertRefresh(client, current.id, nextHash, current.expires_at);
}

export async function revokeSession(client: PoolClient, id: string) {
    await client.query("UPDATE admin_sessions SET revoked_at = CURRENT_TIMESTAMP WHERE id = $1 AND revoked_at IS NULL", [id]);
}
