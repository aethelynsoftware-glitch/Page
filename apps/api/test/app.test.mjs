import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { test } from "node:test";
import {
    CASE_STUDIES_PATH, INQUIRIES_PATH, caseStudiesResponseSchema, inquiryResponseSchema,
} from "@aethelyn/shared";
import { createApp } from "../dist/createApp.js";

async function startTestApp(t, dependencies = {}) {
    const saved = [];
    const server = createApp({
        inquiries: {
            async create(inquiry) {
                saved.push(inquiry);
                return randomUUID();
            },
        },
        caseStudies: { list: async () => [] },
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
    assert.equal((await post(JSON.stringify({ ...inquiry, unexpected: true }))).status, 400);
    assert.equal((await post("{")).status, 400);
    assert.equal((await post("x", "text/plain")).status, 415);
    assert.equal((await post(JSON.stringify({ ...inquiry, message: "a".repeat(35_000) }))).status, 413);
    assert.equal(saved.length, 0);
});

test("sets API security headers and keeps browser requests same-origin", async (t) => {
    const { baseUrl } = await startTestApp(t);
    const health = await fetch(baseUrl + "/api/health");
    assert.equal(health.status, 200);
    assert.equal(health.headers.get("cache-control"), "no-store");
    assert.equal(health.headers.get("x-content-type-options"), "nosniff");
    assert.equal(health.headers.get("x-powered-by"), null);

    const preflight = await fetch(baseUrl + INQUIRIES_PATH, {
        method: "OPTIONS",
        headers: {
            Origin: "https://different.example",
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "content-type",
        },
    });
    assert.equal(preflight.headers.get("access-control-allow-origin"), null);
    assert.equal(preflight.headers.get("access-control-allow-credentials"), null);
});

test("allows CORS preflight and JSON submissions for the configured origin", async (t) => {
    const origin = "https://frontend.example";
    const { baseUrl, saved } = await startTestApp(t, { corsOrigin: origin });
    const preflight = await fetch(baseUrl + INQUIRIES_PATH, {
        method: "OPTIONS",
        headers: {
            Origin: origin,
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "content-type",
        },
    });
    assert.equal(preflight.status, 204);
    assert.equal(preflight.headers.get("vary"), "Origin");
    assert.equal(preflight.headers.get("access-control-allow-origin"), origin);
    assert.equal(preflight.headers.get("access-control-allow-methods"), "GET, HEAD, POST");
    assert.equal(preflight.headers.get("access-control-allow-headers"), "Content-Type");
    assert.equal(preflight.headers.get("access-control-allow-credentials"), null);
    assert.equal(saved.length, 0);

    const response = await fetch(baseUrl + INQUIRIES_PATH, {
        method: "POST",
        headers: { Origin: origin, "Content-Type": "application/json" },
        body: JSON.stringify(inquiry),
    });
    assert.equal(response.status, 201);
    assert.equal(response.headers.get("access-control-allow-origin"), origin);
    assert.equal(response.headers.get("vary"), "Origin");
    assert.equal(response.headers.get("access-control-allow-credentials"), null);
    assert.equal(saved.length, 1);
});

test("keeps regular requests working without granting CORS to other origins", async (t) => {
    const { baseUrl, post, saved } = await startTestApp(t, { corsOrigin: "https://frontend.example" });
    const origin = "https://other.example";
    const preflight = await fetch(baseUrl + INQUIRIES_PATH, {
        method: "OPTIONS",
        headers: { Origin: origin, "Access-Control-Request-Method": "POST" },
    });
    assert.equal(preflight.headers.get("vary"), "Origin");
    assert.equal(preflight.headers.get("access-control-allow-origin"), null);
    assert.equal(preflight.headers.get("access-control-allow-methods"), null);
    assert.equal(saved.length, 0);

    const health = await fetch(baseUrl + "/api/health", { headers: { Origin: origin } });
    assert.equal(health.status, 200);
    assert.equal(health.headers.get("vary"), "Origin");
    assert.equal(health.headers.get("access-control-allow-origin"), null);
    assert.equal((await post(JSON.stringify(inquiry))).status, 201);
    assert.equal(saved.length, 1);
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

test("lists bilingual portfolio demonstrations", async (t) => {
    const localized = (es, en) => ({ es, en });
    const cases = [{
        id: "restaurant-qr-menu",
        branch: "presencia",
        title: localized("Menú QR", "QR menu"),
        sector: localized("Restaurantes", "Restaurants"),
        challenge: localized("Consultar la carta", "Check the menu"),
        approach: localized("Abrir la carta vía QR", "Open the menu via QR"),
        features: [localized("Fotos y precios", "Photos and prices")],
    }];
    const { baseUrl } = await startTestApp(t, { caseStudies: { list: async () => cases } });

    const response = await fetch(baseUrl + CASE_STUDIES_PATH);
    assert.equal(response.status, 200);
    assert.deepEqual(caseStudiesResponseSchema.parse(await response.json()), { cases });
});

test("supports an empty portfolio", async (t) => {
    const { baseUrl } = await startTestApp(t);
    const response = await fetch(baseUrl + CASE_STUDIES_PATH);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { cases: [] });
});

test("reports failed database operations independently of liveness", async (t) => {
    const offline = async () => { throw Error("test database unavailable"); };
    const { baseUrl, post } = await startTestApp(t, {
        inquiries: { create: offline },
        caseStudies: { list: offline },
        checkReadiness: offline,
    });
    assert.equal((await fetch(baseUrl + "/api/health")).status, 200);
    assert.equal((await fetch(baseUrl + "/api/ready")).status, 503);
    const response = await post(JSON.stringify(inquiry));
    assert.equal(response.status, 500);
    assert.deepEqual(await response.json(), { error: "internal_error" });
    const portfolio = await fetch(baseUrl + CASE_STUDIES_PATH);
    assert.equal(portfolio.status, 500);
    assert.deepEqual(await portfolio.json(), { error: "internal_error" });
});
