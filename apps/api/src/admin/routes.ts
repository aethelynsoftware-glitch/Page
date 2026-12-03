import {
    adminAuditPageSchema, adminCaseStudyCreateSchema, adminCaseStudyPatchSchema, adminInquiryFiltersSchema,
    adminInquiryPageSchema, adminInquiryPatchSchema, caseStudyIdSchema,
} from "@aethelyn/shared";
import type { AdminInquiry } from "@aethelyn/shared";
import bcrypt from "bcryptjs";
import express from "express";
import type { Request, RequestHandler } from "express";
import type { Pool, PoolClient } from "pg";
import { z } from "zod";
import type { createAdminAuth } from "./auth.js";
import type { AdminConfig } from "./config.js";
import { BCRYPT_COST, keyedHash, passwordSchema } from "./crypto.js";
import {
    createCaseStudy, deleteCaseStudy, deleteInquiry, getAuditPage, getCaseStudies, getInquiries,
    getInquiryExportRows, getStats, patchCaseStudy, patchInquiry,
} from "./records.js";
import { clearSessionCookies } from "./request.js";
import { audit, lockAccountLimit, recordAccountFailure, resetAccountLimit, transaction } from "./store.js";
import type { AdminSession } from "./store.js";

const maxExportRows = 2_000;
const passwordChange = z.strictObject({
    currentPassword: passwordSchema,
    newPassword: passwordSchema.refine((value) => [...value].length >= 12),
}).refine(({ currentPassword, newPassword }) => currentPassword !== newPassword);

const inquiryCsvColumns = [
    "id", "name", "email", "company", "service", "budget", "phone", "message", "status", "priority", "notes", "created_at", "updated_at",
] as const satisfies readonly (keyof AdminInquiry)[];

class AdminRequestError extends Error {
    constructor(readonly status: number, readonly code: string) {
        super(code);
    }
}

function parse<T>(schema: z.ZodType<T>, input: unknown) {
    const result = schema.safeParse(input);
    if (!result.success) throw new AdminRequestError(400, "invalid_request");
    return result.data;
}

function parseBody<T>(schema: z.ZodType<T>, request: Request) {
    if (!request.is("application/json")) throw new AdminRequestError(415, "unsupported_media_type");
    return parse(schema, request.body);
}

function csvCell(value: string | null) {
    const text = value ?? "";
    const safe = /^\s*[=+@\-\uFF1D\uFF0B\uFF0D\uFF20]|^[\t\r\n]/u.test(text) ? `'${text}` : text;
    return `"${safe.replaceAll('"', '""')}"`;
}

function renderInquiryCsv(rows: AdminInquiry[]) {
    return [inquiryCsvColumns.join(","), ...rows.map((row) => inquiryCsvColumns.map((column) => csvCell(row[column])).join(","))]
        .join("\r\n") + "\r\n";
}

type EndpointResult = {
    status?: number;
    body?: object;
    csv?: string;
    auditAction?: string;
    clearCookies?: boolean;
    retryAfter?: number;
};
type Endpoint = (client: PoolClient, request: Request, session: AdminSession) => Promise<EndpointResult>;
type SessionOperation = "use" | "password" | "global-revoke";

async function lockActiveSession(client: PoolClient, session: AdminSession, operation: SessionOperation) {
    // Serialize global revocations with other operations that revoke multiple sessions.
    if (operation === "global-revoke") await client.query("SELECT pg_advisory_xact_lock(9402, 1)");
    if (operation === "password") {
        await client.query("SELECT pg_advisory_xact_lock_shared(9402, 1)");
        await client.query("SELECT id FROM admin_users WHERE id = $1 FOR NO KEY UPDATE", [session.admin_id]);
    }

    const rowLock = operation === "use" ? "FOR SHARE" : "FOR NO KEY UPDATE";
    const result = await client.query(`
        SELECT id FROM admin_sessions
        WHERE id = $1 AND admin_id = $2 AND revoked_at IS NULL AND expires_at > statement_timestamp()
        ${rowLock}
    `, [session.id, session.admin_id]);
    return result.rowCount === 1;
}

export function createAdminRouter(pool: Pool, auth: ReturnType<typeof createAdminAuth>, config: AdminConfig) {
    const router = express.Router();
    router.use(auth.requireAdmin, express.json({ limit: "192kb", inflate: false }));

    function endpoint(action: string, run: Endpoint, operation: SessionOperation = "use"): RequestHandler {
        return async (request, response) => {
            const session = response.locals.adminSession as AdminSession;
            let result: EndpointResult;
            try {
                result = await transaction(pool, async (client) => {
                    if (!await lockActiveSession(client, session, operation)) throw new AdminRequestError(401, "unauthenticated");
                    const outcome = await run(client, request, session);
                    await audit(client, outcome.auditAction ?? action, session.admin_id, auth.auditIp(request));
                    return outcome;
                });
            } catch (error) {
                if (!(error instanceof AdminRequestError)) throw error;
                response.status(error.status).json({ error: error.code });
                return;
            }

            if (result.clearCookies) clearSessionCookies(response);
            if (result.retryAfter) response.set("Retry-After", String(result.retryAfter));
            if (result.csv !== undefined) {
                response.attachment("consultas.csv").type("text/csv").send(result.csv);
                return;
            }
            response.status(result.status ?? 200);
            if (result.body) response.json(result.body);
            else response.end();
        };
    }

    router.get("/stats", endpoint("admin.stats.read", async (client) => ({ body: await getStats(client) })));

    router.get("/inquiries", endpoint("admin.inquiries.list", async (client, request) => {
        const { limit, offset, ...filters } = parse(adminInquiryPageSchema, request.query);
        return { body: await getInquiries(client, filters, limit, offset) };
    }));

    router.get("/inquiries/export.csv", endpoint("admin.inquiries.export", async (client, request) => {
        const filters = parse(adminInquiryFiltersSchema, request.query);
        const rows = await getInquiryExportRows(client, filters, maxExportRows + 1);
        if (rows.length > maxExportRows) throw new AdminRequestError(422, "export_limit_exceeded");
        return { csv: renderInquiryCsv(rows) };
    }));

    router.patch("/inquiries/:id", endpoint("admin.inquiries.update", async (client, request) => {
        const id = parse(z.uuid(), request.params.id);
        const patch = parseBody(adminInquiryPatchSchema, request);
        const updated = await patchInquiry(client, id, patch);
        if (!updated) throw new AdminRequestError(404, "not_found");
        return { body: updated };
    }));

    router.delete("/inquiries/:id", endpoint("admin.inquiries.delete", async (client, request) => {
        if (!await deleteInquiry(client, parse(z.uuid(), request.params.id))) throw new AdminRequestError(404, "not_found");
        return { status: 204 };
    }));

    router.get("/case-studies", endpoint("admin.case_studies.list", async (client) => ({ body: { cases: await getCaseStudies(client) } })));

    router.post("/case-studies", endpoint("admin.case_studies.create", async (client, request) => {
        const entry = await createCaseStudy(client, parseBody(adminCaseStudyCreateSchema, request));
        if (!entry) throw new AdminRequestError(409, "case_study_exists");
        return { status: 201, body: { case: entry } };
    }));

    router.patch("/case-studies/:id", endpoint("admin.case_studies.update", async (client, request) => {
        const id = parse(caseStudyIdSchema, request.params.id);
        const patch = parseBody(adminCaseStudyPatchSchema, request);
        const entry = await patchCaseStudy(client, id, patch);
        if (!entry) throw new AdminRequestError(404, "not_found");
        return { body: { case: entry } };
    }));

    router.delete("/case-studies/:id", endpoint("admin.case_studies.delete", async (client, request) => {
        if (!await deleteCaseStudy(client, parse(caseStudyIdSchema, request.params.id))) throw new AdminRequestError(404, "not_found");
        return { status: 204 };
    }));

    router.get("/audit-logs", endpoint("admin.audit_logs.read", async (client, request) => {
        const { limit, before } = parse(adminAuditPageSchema, request.query);
        return { body: await getAuditPage(client, limit, before) };
    }));

    router.delete("/sessions", endpoint("admin.sessions.revoke_all", async (client) => {
        await client.query(`
            UPDATE admin_sessions SET revoked_at = statement_timestamp()
            WHERE revoked_at IS NULL AND expires_at > statement_timestamp()
        `);
        return { status: 204, clearCookies: true };
    }, "global-revoke"));

    router.post("/password", endpoint("admin.password.change", async (client, request, session) => {
        const { currentPassword, newPassword } = parseBody(passwordChange, request);
        const key = keyedHash(config.AUDIT_IP_HMAC_SECRET, "admin-password-change", session.admin_id);
        const limit = await lockAccountLimit(client, key);
        if (limit.retry_after) {
            return { status: 429, body: { error: "rate_limited" }, auditAction: "admin.password.rate_limited", retryAfter: limit.retry_after };
        }

        const { rows } = await client.query<{ password_hash: string }>("SELECT password_hash FROM admin_users WHERE id = $1", [session.admin_id]);
        if (!rows[0] || !await bcrypt.compare(currentPassword, rows[0].password_hash)) {
            await recordAccountFailure(client, key, limit.attempts);
            return { status: 403, body: { error: "invalid_current_password" }, auditAction: "admin.password.rejected" };
        }

        await resetAccountLimit(client, key);
        await client.query("UPDATE admin_users SET password_hash = $2 WHERE id = $1",
            [session.admin_id, await bcrypt.hash(newPassword, BCRYPT_COST)]);
        await client.query(`
            UPDATE admin_sessions SET revoked_at = statement_timestamp()
            WHERE admin_id = $1 AND revoked_at IS NULL AND expires_at > statement_timestamp()
        `, [session.admin_id]);
        return { status: 204, clearCookies: true };
    }, "password"));

    return router;
}
