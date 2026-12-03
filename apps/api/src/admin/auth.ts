import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import express from "express";
import type { Request, RequestHandler, Response } from "express";
import type { Pool } from "pg";
import { z } from "zod";
import type { AdminConfig } from "./config.js";
import { BCRYPT_COST, decryptTotp, emailSchema, keyedHash, matchingTotpStep, passwordSchema } from "./crypto.js";
import {
    auditIp, clearSessionCookies, csrfToken, getRequestIp, hasCsrf, isAllowedOrigin, isMutation,
    readRefreshToken, readSession, refreshHash, setSessionCookies,
} from "./request.js";
import {
    audit, consumeTotpStep, createSession, findAdminForLogin, findRefresh, lockAccountLimit, lockRefreshSession,
    recordAccountFailure, reserveIpAttempt, resetAccountLimit, revokeSession, rotateRefresh, transaction,
} from "./store.js";
import type { AdminSession } from "./store.js";

const loginSchema = z.strictObject({
    email: emailSchema,
    password: passwordSchema,
    totpCode: z.string().regex(/^\d{6}$/).optional(),
});

function sendUnauthenticated(response: Response) {
    response.status(401).json({ error: "unauthenticated" });
}

function sendForbidden(response: Response) {
    response.status(403).json({ error: "forbidden" });
}

function sendRateLimited(response: Response, retryAfter: number) {
    response.set("Retry-After", String(retryAfter)).status(429).json({ error: "rate_limited" });
}

export function createAdminAuth(pool: Pool, config: AdminConfig) {
    const router = express.Router();
    let dummyHash: Promise<string> | undefined;

    function sessionPayload(session: AdminSession) {
        return { admin: { id: session.admin_id, email: session.email }, csrfToken: csrfToken(config, session.id) };
    }

    const requireOrigin: RequestHandler = (request, response, next) => {
        if (!isAllowedOrigin(config, request)) {
            sendForbidden(response);
            return;
        }
        next();
    };

    const requireAdmin: RequestHandler = async (request, response, next) => {
        const session = await readSession(pool, config, request);
        if (!session) {
            sendUnauthenticated(response);
            return;
        }
        if (isMutation(request) && (!isAllowedOrigin(config, request) || !hasCsrf(config, request, session.id))) {
            sendForbidden(response);
            return;
        }
        response.locals.adminSession = session;
        next();
    };

    router.post("/login", requireOrigin, express.json({ limit: "4kb", inflate: false }), async (request, response) => {
        if (!request.is("application/json")) {
            response.status(415).json({ error: "unsupported_media_type" });
            return;
        }
        const body = loginSchema.safeParse(request.body);
        if (!body.success) {
            response.status(400).json({ error: "invalid_credentials_format" });
            return;
        }
        const { email, password, totpCode } = body.data;
        const ip = getRequestIp(config, request);
        const ipHash = auditIp(config, request);
        const ipKey = keyedHash(config.AUDIT_IP_HMAC_SECRET, "admin-login-ip", ip);
        const ipRetry = await reserveIpAttempt(pool, ipKey);
        if (ipRetry) {
            await audit(pool, "auth.login_rate_limited", null, ipHash);
            sendRateLimited(response, ipRetry);
            return;
        }

        const accountKey = keyedHash(config.AUDIT_IP_HMAC_SECRET, "admin-login-account", email);
        const refresh = randomBytes(32).toString("base64url");
        const result = await transaction(pool, async (client) => {
            const limit = await lockAccountLimit(client, accountKey);
            if (limit.retry_after) {
                await audit(client, "auth.login_account_locked", null, ipHash);
                return { retryAfter: limit.retry_after };
            }

            const unknownAccountHash = await (dummyHash ??= bcrypt.hash(randomBytes(32).toString("base64url"), BCRYPT_COST));
            const admin = await findAdminForLogin(client, email);
            const hash = admin?.password_hash ?? unknownAccountHash;
            const validPassword = await bcrypt.compare(password, hash);
            let validTotp = true;
            if (admin?.totp_secret_encrypted) {
                const step = validPassword && config.TOTP_ENCRYPTION_KEY
                    ? matchingTotpStep(decryptTotp(admin.totp_secret_encrypted, config.TOTP_ENCRYPTION_KEY, email), totpCode)
                    : undefined;
                validTotp = step !== undefined && await consumeTotpStep(client, admin.id, step);
            }
            if (!admin || !validPassword || !validTotp) {
                await recordAccountFailure(client, accountKey, limit.attempts);
                await audit(client, "auth.login_failed", admin?.id ?? null, ipHash);
                return {};
            }

            await resetAccountLimit(client, accountKey);
            const session = await createSession(client, admin, refreshHash(config, refresh));
            await audit(client, "auth.login_succeeded", admin.id, ipHash);
            return { session };
        });

        if (result.retryAfter) {
            sendRateLimited(response, result.retryAfter);
            return;
        }
        if (!result.session) {
            sendUnauthenticated(response);
            return;
        }
        await setSessionCookies(config, response, result.session, refresh);
        response.json(sessionPayload(result.session));
    });

    router.get("/me", async (request, response) => {
        const session = await readSession(pool, config, request);
        if (session) {
            response.json(sessionPayload(session));
            return;
        }

        // Recover the CSRF token for an expired access cookie without granting access to the account.
        const token = readRefreshToken(request);
        const fetchSite = request.get("Sec-Fetch-Site");
        if (token && (fetchSite === undefined || fetchSite === "same-origin")) {
            const refresh = await findRefresh(pool, refreshHash(config, token));
            if (refresh && !refresh.used_at) {
                response.status(401).json({ error: "unauthenticated", csrfToken: csrfToken(config, refresh.id) });
                return;
            }
        }
        sendUnauthenticated(response);
    });

    function handleRefresh(action: "refresh" | "logout"): RequestHandler {
        return async (request: Request, response: Response) => {
            const token = readRefreshToken(request);
            if (!token) {
                sendUnauthenticated(response);
                return;
            }
            const ipHash = auditIp(config, request);
            const tokenHash = refreshHash(config, token);
            const nextToken = randomBytes(32).toString("base64url");

            const result = await transaction(pool, async (client) => {
                const session = await lockRefreshSession(client, tokenHash);
                if (!session) return { status: 401 } as const;
                if (!hasCsrf(config, request, session.id)) return { status: 403 } as const;
                if (session.used_at) {
                    await revokeSession(client, session.id);
                    await audit(client, "auth.refresh_reuse", session.admin_id, ipHash);
                    return { status: 401 } as const;
                }

                if (action === "logout") {
                    await revokeSession(client, session.id);
                    await audit(client, "auth.logout", session.admin_id, ipHash);
                    return { status: 204 } as const;
                }
                await rotateRefresh(client, session, tokenHash, refreshHash(config, nextToken));
                await audit(client, "auth.refresh_rotated", session.admin_id, ipHash);
                return { status: 200, session } as const;
            });

            switch (result.status) {
                case 401:
                    clearSessionCookies(response);
                    sendUnauthenticated(response);
                    return;
                case 403:
                    sendForbidden(response);
                    return;
                case 204:
                    clearSessionCookies(response);
                    response.status(204).end();
                    return;
                case 200:
                    await setSessionCookies(config, response, result.session, nextToken);
                    response.json(sessionPayload(result.session));
            }
        };
    }

    router.post("/refresh", requireOrigin, handleRefresh("refresh"));
    router.post("/logout", requireOrigin, handleRefresh("logout"));

    return { router, requireAdmin, auditIp: (request: Request) => auditIp(config, request) };
}
