import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { test } from "node:test";
import { INQUIRIES_PATH, inquiryResponseSchema } from "@aethelyn/shared";
import { createApp } from "../dist/app.js";

async function startTestApp(t, dependencies = {}) {
    const saved = [];
    const server = createApp({
        inquiries: {
            async create(inquiry) {
                saved.push(inquiry);
                return randomUUID();
            },
        },
        checkReadiness: async () => {},
        ...dependencies,
    }).listen(0, "127.0.0.1");

    await once(server, "listening");
    t.after(() => new Promise((resolve, reject) => {
        server.close((error) => error ? reject(error) : resolve());
    }));
    const baseUrl = `http://127.0.0.1:${server.address().port}`;
    const post = (body, contentType = "application/json") => fetch(baseUrl + INQUIRIES_PATH, {
        method: "POST",
        headers: { "Content-Type": contentType },
        body,
    });
    return { baseUrl, post, saved };
}

const inquiry = {
    name: "  Ana Pérez  ",
    email: "ana@example.com",
    message: "Quiero consultar sobre un proyecto.",
};

test("persists validated and normalized inquiries before returning a receipt", async (t) => {
    const { post, saved } = await startTestApp(t);
    const response = await post(JSON.stringify(inquiry));
    assert.equal(response.status, 201);
    assert.equal(response.headers.get("cache-control"), "no-store");
    assert.equal(inquiryResponseSchema.parse(await response.json()).confirmation_sent, false);
    assert.deepEqual(saved, [{ ...inquiry, name: "Ana Pérez" }]);
});

test("rejects malformed, oversized and unsupported requests before storage", async (t) => {
    const { post, saved } = await startTestApp(t);
    assert.equal((await post(JSON.stringify({ ...inquiry, email: "invalid" }))).status, 400);
    assert.equal((await post(JSON.stringify({ ...inquiry, name: "Ana\0" }))).status, 400);
    assert.equal((await post("{")).status, 400);
    assert.equal((await post("x", "text/plain")).status, 415);
    assert.equal((await post(JSON.stringify({ ...inquiry, message: "a".repeat(35_000) }))).status, 413);
    assert.equal(saved.length, 0);
});

test("enforces the contact submission limit", async (t) => {
    const { post, saved } = await startTestApp(t);
    for (let index = 0; index < 10; index += 1) {
        const response = await post(JSON.stringify(inquiry));
        assert.equal(response.status, 201);
        await response.json();
    }
    assert.equal((await post(JSON.stringify(inquiry))).status, 429);
    assert.equal(saved.length, 10);
});

test("reports failed database readiness and failed writes independently of liveness", async (t) => {
    const offline = async () => { throw Error("test database unavailable"); };
    const { baseUrl, post } = await startTestApp(t, {
        inquiries: { create: offline },
        checkReadiness: offline,
    });
    assert.equal((await fetch(baseUrl + "/api/health")).status, 200);
    assert.equal((await fetch(baseUrl + "/api/ready")).status, 503);
    const response = await post(JSON.stringify(inquiry));
    assert.equal(response.status, 500);
    assert.deepEqual(await response.json(), { error: "internal_error" });
});
