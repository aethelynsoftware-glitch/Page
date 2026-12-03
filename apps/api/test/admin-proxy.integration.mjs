import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { test } from "node:test";
import proxy from "../../../proxy.ts";
import { readAdminConfig } from "../dist/admin/config.js";
import { getClientIp } from "../dist/admin/request.js";

test("Vercel attaches the IP proof accepted by the production Fly API", (t) => {
    const options = {
        NODE_ENV: "production",
        FLY_APP_NAME: "integration-app",
        ADMIN_ORIGIN: "https://frontend.example.test",
        ADMIN_PROXY_SECRET: randomBytes(32).toString("hex"),
        JWT_SECRET: randomBytes(32).toString("hex"),
        JWT_REFRESH_SECRET: randomBytes(32).toString("hex"),
        AUDIT_IP_HMAC_SECRET: randomBytes(32).toString("hex"),
    };
    const saved = process.env.ADMIN_PROXY_SECRET;
    t.after(() => {
        if (saved === undefined) delete process.env.ADMIN_PROXY_SECRET;
        else process.env.ADMIN_PROXY_SECRET = saved;
    });
    process.env.ADMIN_PROXY_SECRET = options.ADMIN_PROXY_SECRET;
    const config = readAdminConfig(options);
    const url = options.ADMIN_ORIGIN + "/api/auth/login";

    for (const originalHeaders of [
        { "X-Vercel-Forwarded-For": "203.0.113.12", "X-Forwarded-For": "192.0.2.34" },
        { "X-Forwarded-For": "203.0.113.12, 192.0.2.34" },
    ]) {
        const response = proxy(new Request(url, { headers: originalHeaders }));
        const headers = new Headers({ "Fly-Client-IP": "192.0.2.34" });
        const prefix = "x-middleware-request-";
        for (const [name, value] of response.headers) {
            if (name.startsWith(prefix)) headers.set(name.slice(prefix.length), value);
        }
        assert.equal(getClientIp({
            get: (name) => headers.get(name) ?? undefined,
            socket: { remoteAddress: "127.0.0.1" },
        }, config), "203.0.113.12");
    }

    delete process.env.ADMIN_PROXY_SECRET;
    const unavailable = proxy(new Request(url, { headers: { "X-Vercel-Forwarded-For": "203.0.113.12" } }));
    assert.equal(unavailable.status, 503);
    assert.equal(unavailable.headers.get("Cache-Control"), "no-store");
});
