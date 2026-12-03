import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { randomBytes } from "node:crypto";
import { once } from "node:events";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { Pool } from "pg";
import { chromium } from "playwright-core";
import { preview } from "vite";
import { createApplication } from "../dist/application.js";

const exec = promisify(execFile);
const repo = new URL("../../../", import.meta.url);
const webOrigin = "http://127.0.0.1:4173";

test("admin web escapes inquiry text and coordinates session renewal under the production CSP", { timeout: 60_000 }, async (t) => {
    const connection = process.env.ADMIN_INTEGRATION_DATABASE_URL;
    assert.ok(connection, "Set ADMIN_INTEGRATION_DATABASE_URL to the local PostgreSQL database.");
    const url = new URL(connection);
    assert.ok(["127.0.0.1", "localhost", "[::1]"].includes(url.hostname));

    const rootPool = new Pool({ connectionString: connection });
    const schema = "auth_web_" + randomBytes(12).toString("hex");
    t.after(async () => {
        try {
            await rootPool.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE`);
        } finally {
            await rootPool.end();
        }
    });
    await rootPool.query(`CREATE SCHEMA ${schema}`);
    url.searchParams.set("options", "-c search_path=" + schema);
    const runtime = {
        ...process.env,
        NODE_ENV: "test",
        DATABASE_URL: url.href,
        ADMIN_ORIGIN: webOrigin,
        JWT_SECRET: randomBytes(32).toString("hex"),
        JWT_REFRESH_SECRET: randomBytes(32).toString("hex"),
        AUDIT_IP_HMAC_SECRET: randomBytes(32).toString("hex"),
        ADMIN_EMAIL: "browser-admin@example.test",
        ADMIN_INITIAL_PASSWORD: randomBytes(24).toString("hex"),
    };
    delete runtime.ADMIN_TOTP_SECRET;
    await exec(process.execPath, ["apps/api/dist/db/migrate.js"], { cwd: repo, env: runtime });
    await exec(process.execPath, ["apps/api/dist/admin/seed.js"], { cwd: repo, env: runtime });

    const application = createApplication(runtime);
    t.after(() => application.pool.end());
    const server = application.app.listen(0, "127.0.0.1");
    t.after(() => new Promise((resolve) => server.close(resolve)));
    await once(server, "listening");
    const apiOrigin = `http://127.0.0.1:${server.address().port}`;
    const message = "Consulta con <strong>texto literal</strong> en el mensaje.";
    const created = await fetch(apiOrigin + "/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            name: "Contacto de prueba",
            email: "browser-inquiry@example.test",
            message,
        }),
    });
    assert.equal(created.status, 201);

    process.env.FLY_API_ORIGIN ??= "https://api.example.test";
    const { config } = await import("../../../vercel.ts");
    const adminConfig = config.headers.find(({ source }) => source === "/admin/:path*");
    const headers = Object.fromEntries(adminConfig.headers.map(({ key, value }) => [key, value]));
    const website = await preview({
        configFile: false,
        root: fileURLToPath(new URL("apps/web/", repo)),
        preview: {
            host: "127.0.0.1",
            port: 4173,
            strictPort: true,
            proxy: { "/api": { target: apiOrigin } },
            headers,
        },
    });
    t.after(() => new Promise((resolve) => website.httpServer.close(resolve)));

    const executablePath = process.env.ADMIN_TEST_BROWSER_BIN;
    const browser = await chromium.launch(executablePath ? { executablePath } : { channel: "chrome" });
    t.after(() => browser.close());
    const browserContext = await browser.newContext();
    const page = await browserContext.newPage();
    page.setDefaultTimeout(8_000);
    const policyErrors = [];
    page.on("pageerror", (error) => policyErrors.push(error.message));
    page.on("console", (event) => {
        if (event.type() === "error" && event.text().includes("Content Security Policy")) policyErrors.push(event.text());
    });

    await page.goto(webOrigin + "/admin/inquiries");
    await page.waitForURL("**/admin/login");
    await page.getByLabel("Correo electrónico").fill(runtime.ADMIN_EMAIL);
    await page.getByLabel("Contraseña", { exact: true }).fill(runtime.ADMIN_INITIAL_PASSWORD);
    await page.getByRole("button", { name: "Entrar" }).click();
    await page.getByRole("link", { name: "Consultas", exact: true }).click();
    await page.getByRole("button", { name: "Editar consulta de Contacto de prueba" }).click();
    const content = page.getByText(message, { exact: true });
    await content.waitFor();
    assert.equal(await content.textContent(), message);
    assert.equal(await page.locator("strong").filter({ hasText: "texto literal" }).count(), 0);
    const robots = await page.locator('meta[name="robots"]').getAttribute("content");
    assert.equal(robots, "noindex, nofollow");
    const cookies = await page.context().cookies();
    const adminCookies = cookies.filter(({ name }) => name.startsWith("__Host-admin_"));
    assert.equal(adminCookies.length, 2);
    for (const cookie of adminCookies) {
        assert.equal(cookie.httpOnly, true);
        assert.equal(cookie.secure, true);
        assert.equal(cookie.sameSite, "Strict");
    }
    assert.deepEqual(policyErrors, []);

    await browserContext.clearCookies({ name: "__Host-admin_access" });
    let renewals = 0;
    browserContext.on("request", (request) => {
        if (request.method() === "POST" && request.url() === webOrigin + "/api/auth/refresh") renewals += 1;
    });
    const secondTab = await browserContext.newPage();
    await Promise.all([page.goto(webOrigin + "/admin"), secondTab.goto(webOrigin + "/admin/security")]);
    await Promise.all([
        page.getByRole("heading", { name: "Resumen", exact: true }).waitFor(),
        secondTab.getByRole("heading", { name: "Seguridad", exact: true }).waitFor(),
    ]);
    assert.equal(renewals, 1);
    assert.deepEqual(policyErrors, []);
});
