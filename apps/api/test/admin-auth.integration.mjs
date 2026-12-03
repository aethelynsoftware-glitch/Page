import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { createHmac, randomBytes, randomUUID } from "node:crypto";
import { once } from "node:events";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { promisify } from "node:util";
import { Pool } from "pg";
import { createApplication } from "../dist/application.js";

const exec = promisify(execFile);
const repo = new URL("../../../", import.meta.url);
const migrations = new URL("../migrations/", import.meta.url);
const databaseUrl = process.env.ADMIN_INTEGRATION_DATABASE_URL;
const testTotpKey = "12345678901234567890";
const testTotpBase32 = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ";

function currentTotp() {
    const counter = Buffer.alloc(8);
    counter.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30_000)));
    const digest = createHmac("sha1", testTotpKey).update(counter).digest();
    const offset = digest[19] & 15;
    const code = (digest.readUInt32BE(offset) & 0x7fffffff) % 1_000_000;
    return code.toString().padStart(6, "0");
}

function sessionCookies(response) {
    const cookies = response.headers.getSetCookie();
    assert.equal(cookies.length, 2);
    for (const cookie of cookies) {
        assert.match(cookie, /^__Host-admin_(access|refresh)=/);
        assert.match(cookie, /; HttpOnly/i);
        assert.match(cookie, /; Secure/i);
        assert.match(cookie, /; SameSite=Strict/i);
        assert.match(cookie, /; Path=\/(?:;|$)/i);
    }
    return cookies.map((cookie) => cookie.split(";")[0]).join("; ");
}

test("admin authentication and migration against PostgreSQL", { timeout: 30_000 }, async () => {
    assert.ok(databaseUrl, "Set ADMIN_INTEGRATION_DATABASE_URL to the local PostgreSQL database.");
    const url = new URL(databaseUrl);
    assert.ok(["127.0.0.1", "localhost", "[::1]"].includes(url.hostname));

    const rootPool = new Pool({ connectionString: databaseUrl });
    const schema = "auth_test_" + randomBytes(12).toString("hex");
    url.searchParams.set("options", "-c search_path=" + schema);
    const runtime = {
        ...process.env,
        NODE_ENV: "test",
        DATABASE_URL: url.href,
        ADMIN_ORIGIN: "http://127.0.0.1:8080",
        JWT_SECRET: randomBytes(32).toString("hex"),
        JWT_REFRESH_SECRET: randomBytes(32).toString("hex"),
        AUDIT_IP_HMAC_SECRET: randomBytes(32).toString("hex"),
        TOTP_ENCRYPTION_KEY: randomBytes(32).toString("hex"),
        ADMIN_TOTP_SECRET: testTotpBase32,
        ADMIN_EMAIL: "admin@example.test",
        ADMIN_INITIAL_PASSWORD: randomBytes(24).toString("hex"),
    };
    await rootPool.query(`CREATE SCHEMA ${schema}`);
    const pool = new Pool({ connectionString: url.href });
    let application;
    let server;
    try {
        await pool.query("CREATE TABLE schema_migrations (filename text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())");
        for (const name of ["001_create_inquiries.sql", "002_case_studies.sql"]) {
            await pool.query(await readFile(new URL(name, migrations), "utf8"));
            await pool.query("INSERT INTO schema_migrations (filename) VALUES ($1)", [name]);
        }
        const inquiryId = randomUUID();
        await pool.query(
            "INSERT INTO inquiries (id, name, email, message, created_at) VALUES ($1, 'Ana', 'ana@example.test', 'Hola', '2026-01-01T00:00:00Z')",
            [inquiryId],
        );

        const migrate = () => exec(process.execPath, ["apps/api/dist/db/migrate.js"], { cwd: repo, env: runtime });
        await migrate();
        await migrate();
        const migration = await pool.query("SELECT filename FROM schema_migrations WHERE filename = '003_admin_auth.sql'");
        assert.equal(migration.rowCount, 1);
        const inquiry = await pool.query("SELECT status, priority, updated_at = created_at AS date_preserved FROM inquiries WHERE id = $1", [inquiryId]);
        assert.deepEqual(inquiry.rows[0], { status: "new", priority: "normal", date_preserved: true });
        const published = await pool.query("SELECT bool_and(is_published) AS all_published FROM case_studies");
        assert.equal(published.rows[0].all_published, true);
        const draft = await pool.query(`
            INSERT INTO case_studies (id, branch, title, sector, challenge, approach, features, display_order)
            SELECT 'draft-example', branch, title, sector, challenge, approach, features, display_order
            FROM case_studies LIMIT 1
            RETURNING is_published
        `);
        assert.equal(draft.rows[0].is_published, false);

        await exec("npm", ["run", "admin:seed"], { cwd: repo, env: runtime });
        const seeded = await pool.query("SELECT id, password_hash, totp_secret_encrypted FROM admin_users WHERE email = $1", [runtime.ADMIN_EMAIL]);
        assert.equal(seeded.rowCount, 1);
        assert.match(seeded.rows[0].password_hash, /^\$2[aby]\$12\$/);
        assert.match(seeded.rows[0].totp_secret_encrypted, /^v1\./);
        assert.ok(!seeded.rows[0].totp_secret_encrypted.includes(testTotpBase32));

        application = createApplication(runtime);
        server = application.app.listen(0, "127.0.0.1");
        await once(server, "listening");
        const authUrl = `http://127.0.0.1:${server.address().port}/api/auth`;
        const login = await fetch(authUrl + "/login", {
            method: "POST",
            headers: { Origin: runtime.ADMIN_ORIGIN, "Content-Type": "application/json" },
            body: JSON.stringify({ email: runtime.ADMIN_EMAIL, password: runtime.ADMIN_INITIAL_PASSWORD, totpCode: currentTotp() }),
        });
        assert.equal(login.status, 200);
        assert.equal(login.headers.get("cache-control"), "no-store");
        const firstCookies = sessionCookies(login);
        const { admin, csrfToken } = await login.json();
        assert.deepEqual(admin, { id: seeded.rows[0].id, email: runtime.ADMIN_EMAIL });
        assert.ok(csrfToken);
        const me = await fetch(authUrl + "/me", { headers: { Cookie: firstCookies } });
        assert.equal(me.status, 200);
        assert.deepEqual(await me.json(), { admin, csrfToken });

        const headerFor = (cookie) => ({ Cookie: cookie, Origin: runtime.ADMIN_ORIGIN, "X-CSRF-Token": csrfToken });
        const refresh = await fetch(authUrl + "/refresh", { method: "POST", headers: headerFor(firstCookies) });
        assert.equal(refresh.status, 200);
        const secondCookies = sessionCookies(refresh);
        assert.notEqual(firstCookies, secondCookies);
        const tokens = await pool.query("SELECT count(*)::int AS total, count(used_at)::int AS used FROM refresh_tokens");
        assert.deepEqual(tokens.rows[0], { total: 2, used: 1 });

        const logout = await fetch(authUrl + "/logout", { method: "POST", headers: headerFor(secondCookies) });
        assert.equal(logout.status, 204);
        const revoked = await pool.query("SELECT revoked_at IS NOT NULL AS revoked FROM admin_sessions");
        assert.equal(revoked.rows[0].revoked, true);
        const audit = await pool.query("SELECT action, ip_hash FROM admin_audit_logs WHERE admin_id = $1 ORDER BY id", [admin.id]);
        assert.deepEqual(audit.rows.map(({ action }) => action), ["auth.login_succeeded", "auth.refresh_rotated", "auth.logout"]);
        for (const { ip_hash } of audit.rows) assert.match(ip_hash, /^[\w-]{43}$/);
    } finally {
        if (server) {
            server.close();
            await once(server, "close");
        }
        if (application) await application.pool.end();
        await pool.end();
        try {
            await rootPool.query(`DROP SCHEMA ${schema} CASCADE`);
        } finally {
            await rootPool.end();
        }
    }
});
