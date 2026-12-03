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

function digest(key, purpose, value) {
    return createHmac("sha256", key).update(purpose).update("\0").update(value).digest("base64url");
}

function signedIp(key, ip) {
    const timestamp = String(Math.floor(Date.now() / 1_000));
    return {
        "X-Aethelyn-Proxy-Time": timestamp,
        "X-Aethelyn-Proxy-Proof": digest(key, "vercel-client-ip", `${timestamp}\n${ip}`),
    };
}

async function checkProxyRateLimit(authUrl, runtime, pool) {
    const flyPeer = "198.51.100.10";
    const clientA = "203.0.113.12";
    const clientB = "203.0.113.13";
    const password = randomBytes(24).toString("hex");
    let sequence = 0;
    const attempt = (proxyHeaders) => fetch(authUrl + "/login", {
        method: "POST",
        headers: { Origin: runtime.ADMIN_ORIGIN, "Content-Type": "application/json", ...proxyHeaders },
        body: JSON.stringify({ email: `proxy-test-${++sequence}@example.test`, password }),
    });
    const fromVercel = (ip) => ({
        "Fly-Client-IP": flyPeer,
        "X-Vercel-Forwarded-For": ip,
        ...signedIp(runtime.ADMIN_PROXY_SECRET, ip),
    });

    for (let slot = 0; slot < 5; slot++) {
        const response = await attempt(fromVercel(clientA));
        assert.equal(response.status, 401);
        await response.json();
    }
    const limited = await attempt(fromVercel(clientA));
    assert.equal(limited.status, 429);
    assert.equal((await limited.json()).error, "rate_limited");
    const retryAfter = Number(limited.headers.get("retry-after"));
    assert.ok(retryAfter > 0 && retryAfter <= 900);

    const secondClient = await attempt(fromVercel(clientB));
    assert.equal(secondClient.status, 401);
    await secondClient.json();
    const forwardedFallback = await attempt({
        "Fly-Client-IP": flyPeer,
        "X-Forwarded-For": `${clientB}, ${flyPeer}`,
        ...signedIp(runtime.ADMIN_PROXY_SECRET, clientB),
    });
    assert.equal(forwardedFallback.status, 401);
    await forwardedFallback.json();

    const directFly = await attempt({ "Fly-Client-IP": flyPeer, "X-Vercel-Forwarded-For": clientA });
    assert.equal(directFly.status, 401);
    await directFly.json();

    const { rows } = await pool.query("SELECT key_hash, attempts FROM admin_login_limits WHERE scope = 'ip'");
    const attempts = new Map(rows.map(({ key_hash, attempts }) => [key_hash, attempts]));
    assert.equal(attempts.size, 4);
    for (const [ip, count] of [[clientA, 6], [clientB, 2], [flyPeer, 1], ["127.0.0.1", 1]]) {
        assert.equal(attempts.get(digest(runtime.AUDIT_IP_HMAC_SECRET, "admin-login-ip", ip)), count);
    }
    const audit = await pool.query(`
        SELECT ip_hash FROM admin_audit_logs WHERE action = 'auth.login_rate_limited'
    `);
    assert.deepEqual(audit.rows, [{ ip_hash: digest(runtime.AUDIT_IP_HMAC_SECRET, "admin-audit-ip", clientA) }]);
}

test("admin authentication and migration against PostgreSQL", { timeout: 60_000 }, async () => {
    assert.ok(databaseUrl, "Set ADMIN_INTEGRATION_DATABASE_URL to the local PostgreSQL database.");
    const url = new URL(databaseUrl);
    assert.ok(["127.0.0.1", "localhost", "[::1]"].includes(url.hostname));

    const rootPool = new Pool({ connectionString: databaseUrl });
    const schema = "auth_test_" + randomBytes(12).toString("hex");
    url.searchParams.set("options", "-c search_path=" + schema);
    const runtime = {
        ...process.env,
        NODE_ENV: "production",
        DATABASE_URL: url.href,
        ADMIN_ORIGIN: "https://admin.example.test",
        ADMIN_TRUST_PROXY: "fly",
        ADMIN_PROXY_SECRET: randomBytes(32).toString("hex"),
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
        const apiUrl = `http://127.0.0.1:${server.address().port}/api`;
        const authUrl = apiUrl + "/auth";
        const unauthenticated = await fetch(apiUrl + "/admin/inquiries");
        assert.equal(unauthenticated.status, 401);
        assert.equal(unauthenticated.headers.get("cache-control"), "no-store");
        assert.equal((await unauthenticated.json()).error, "unauthenticated");

        const publicPortfolio = await fetch(apiUrl + "/case-studies");
        assert.equal(publicPortfolio.status, 200);
        const publicCases = (await publicPortfolio.json()).cases;
        assert.equal(publicCases.some(({ id }) => id === "draft-example"), false);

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

        const crmUrl = apiUrl + `/admin/inquiries/${inquiryId}`;
        const patchHeaders = { Cookie: firstCookies, Origin: runtime.ADMIN_ORIGIN, "Content-Type": "application/json" };
        const denied = await fetch(crmUrl, { method: "PATCH", headers: patchHeaders, body: JSON.stringify({ notes: "Nota de control" }) });
        assert.equal(denied.status, 403);
        assert.equal((await denied.json()).error, "forbidden");
        const original = await pool.query("SELECT notes FROM inquiries WHERE id = $1", [inquiryId]);
        assert.equal(original.rows[0].notes, "");

        const accepted = await fetch(crmUrl, {
            method: "PATCH",
            headers: { ...patchHeaders, "X-CSRF-Token": csrfToken },
            body: JSON.stringify({ notes: "Nota de control" }),
        });
        assert.equal(accepted.status, 200);
        assert.equal((await accepted.json()).inquiry.notes, "Nota de control");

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
        assert.deepEqual(audit.rows.map(({ action }) => action), [
            "auth.login_succeeded", "admin.inquiries.update", "auth.refresh_rotated", "auth.logout",
        ]);
        for (const { ip_hash } of audit.rows) assert.match(ip_hash, /^[\w-]{43}$/);
        await checkProxyRateLimit(authUrl, runtime, pool);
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
