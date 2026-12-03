import assert from "node:assert/strict";
import { test } from "node:test";
import { readDatabaseConfig, readServerConfig } from "../dist/config.js";

const database = { DATABASE_URL: "postgres://127.0.0.1/aethelyn" };

test("keeps development on loopback with the existing API_PORT override", () => {
    assert.deepEqual(readServerConfig(database), {
        ...database,
        API_HOST: "127.0.0.1",
        API_PORT: 3000,
        TRUST_PROXY_HOPS: 0,
    });
    assert.equal(readServerConfig({ ...database, API_PORT: "3100", PORT: "3200" }).API_PORT, 3100);
});

test("uses the platform port in production and supports a configured fallback", () => {
    const production = { ...database, NODE_ENV: "production" };
    assert.deepEqual(readServerConfig({ ...production, API_PORT: "3100", PORT: "3200" }), {
        ...database,
        API_HOST: "0.0.0.0",
        API_PORT: 3200,
        TRUST_PROXY_HOPS: 0,
    });
    assert.deepEqual(readServerConfig({ ...production, API_PORT: "3100", TRUST_PROXY_HOPS: "1" }), {
        ...database,
        API_HOST: "0.0.0.0",
        API_PORT: 3100,
        TRUST_PROXY_HOPS: 1,
    });
});

test("rejects invalid runtime settings before listening", () => {
    assert.throws(() => readServerConfig({ NODE_ENV: "production" }), /DATABASE_URL/);
    assert.throws(() => readServerConfig({ ...database, NODE_ENV: "invalid" }));
    assert.throws(() => readServerConfig({ ...database, NODE_ENV: "production", PORT: "65536" }), /PORT/);
    assert.throws(() => readServerConfig({ ...database, API_HOST: " " }), /API_HOST/);
    assert.throws(() => readServerConfig({ ...database, TRUST_PROXY_HOPS: "-1" }), /TRUST_PROXY_HOPS/);
    assert.throws(() => readDatabaseConfig({ DATABASE_URL: "https://example.com" }), /DATABASE_URL/);
});

test("accepts one exact HTTPS origin when CORS is configured", () => {
    const origin = "https://frontend.example";
    assert.equal(readServerConfig({ ...database, CORS_ORIGIN: origin }).CORS_ORIGIN, origin);
    for (const invalid of [
        "", "*", "https://*.example", "http://frontend.example", origin + "/", origin + "/path",
        origin + "?preview", origin + "#preview", "https://user@frontend.example", origin + ",https://other.example",
    ]) {
        assert.throws(() => readServerConfig({ ...database, CORS_ORIGIN: invalid }), /CORS_ORIGIN/);
    }
});
