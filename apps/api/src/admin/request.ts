import { isIP } from "node:net";
import type { CookieOptions, Request, Response } from "express";
import type { AdminConfig } from "./config.js";
import { ACCESS_SECONDS, equalSecret, keyedHash, signAccessToken, verifyAccessToken } from "./crypto.js";
import type { AdminSession } from "./store.js";
import { findSession } from "./store.js";
import type { Pool } from "pg";

const accessCookie = "__Host-admin_access";
const refreshCookie = "__Host-admin_refresh";
const cookieOptions: CookieOptions = { httpOnly: true, secure: true, sameSite: "strict", path: "/" };

function getCookie(request: Request, name: string) {
    const cookies = request.get("Cookie")?.split(";") ?? [];
    const values = cookies.map((cookie) => cookie.trim()).filter((cookie) => cookie.startsWith(`${name}=`));
    return values.length === 1 ? values[0]?.slice(name.length + 1) : undefined;
}

export function readRefreshToken(request: Request) {
    const token = getCookie(request, refreshCookie);
    return token && /^[\w-]{43}$/.test(token) ? token : undefined;
}

export async function readSession(pool: Pool, config: AdminConfig, request: Request) {
    const claims = await verifyAccessToken(config.JWT_SECRET, getCookie(request, accessCookie));
    return claims ? findSession(pool, claims.sid, claims.sub) : undefined;
}

export function refreshHash(config: AdminConfig, token: string) {
    return keyedHash(config.JWT_REFRESH_SECRET, "admin-refresh", token);
}

export function csrfToken(config: AdminConfig, sessionId: string) {
    return keyedHash(config.JWT_SECRET, "admin-csrf", sessionId);
}

export function hasCsrf(config: AdminConfig, request: Request, sessionId: string) {
    const value = request.get("X-CSRF-Token");
    return value !== undefined && equalSecret(value, csrfToken(config, sessionId));
}

export function isAllowedOrigin(config: AdminConfig, request: Request) {
    const origin = request.get("Origin");
    if (origin !== undefined) return origin === config.ADMIN_ORIGIN;
    const referer = request.get("Referer");
    if (!referer || !URL.canParse(referer)) return false;
    const source = new URL(referer);
    return source.origin === config.ADMIN_ORIGIN && !source.username && !source.password;
}

export function isMutation(request: Request) {
    return request.method !== "GET" && request.method !== "HEAD" && request.method !== "OPTIONS";
}

function normalizeIp(value: string | undefined) {
    const ip = value?.trim();
    if (!ip) return undefined;
    const version = isIP(ip);
    if (version === 4) return ip;
    if (version !== 6 || ip.includes("%")) return undefined;
    const canonical = new URL(`http://[${ip}]`).hostname.slice(1, -1);
    const mapped = /^::ffff:([\da-f]{1,4}):([\da-f]{1,4})$/.exec(canonical);
    if (!mapped?.[1] || !mapped[2]) return canonical;
    const first = Number.parseInt(mapped[1], 16);
    const last = Number.parseInt(mapped[2], 16);
    return [first >> 8, first & 255, last >> 8, last & 255].join(".");
}

export function getRequestIp(config: AdminConfig, request: Request) {
    if (config.proxy === "fly") {
        return normalizeIp(request.get("Fly-Client-IP")) ?? normalizeIp(request.socket.remoteAddress) ?? "unknown";
    }
    if (config.proxy === "development") {
        const forwarded = request.get("X-Forwarded-For")?.split(",").at(-1);
        return normalizeIp(forwarded) ?? normalizeIp(request.socket.remoteAddress) ?? "unknown";
    }
    return normalizeIp(request.socket.remoteAddress) ?? "unknown";
}

export function auditIp(config: AdminConfig, request: Request) {
    return keyedHash(config.AUDIT_IP_HMAC_SECRET, "admin-audit-ip", getRequestIp(config, request));
}

export async function setSessionCookies(config: AdminConfig, response: Response, session: AdminSession, refresh: string) {
    const access = await signAccessToken(config.JWT_SECRET, session.admin_id, session.id);
    const remainingMs = Math.max(0, session.expires_at.getTime() - Date.now());
    response.cookie(accessCookie, access, { ...cookieOptions, maxAge: Math.min(ACCESS_SECONDS * 1000, remainingMs) });
    response.cookie(refreshCookie, refresh, { ...cookieOptions, maxAge: remainingMs });
}

export function clearSessionCookies(response: Response) {
    response.clearCookie(accessCookie, cookieOptions);
    response.clearCookie(refreshCookie, cookieOptions);
}
