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

function readForwardedIp(request: Request) {
    const vercelIp = request.get("X-Vercel-Forwarded-For")?.trim();
    if (normalizeIp(vercelIp)) return vercelIp;
    return request.get("X-Forwarded-For")?.split(",").map((ip) => ip.trim()).find((ip) => normalizeIp(ip));
}

function verifiedForwardedIp(config: AdminConfig, request: Request) {
    const timestamp = request.get("X-Aethelyn-Proxy-Time");
    const signature = request.get("X-Aethelyn-Proxy-Proof");
    if (!config.ADMIN_PROXY_SECRET || !timestamp || !/^\d{10}$/.test(timestamp) || !signature) return undefined;
    if (Math.abs(Math.floor(Date.now() / 1000) - Number(timestamp)) > 60) return undefined;
    const forwarded = readForwardedIp(request);
    if (!forwarded) return undefined;
    const expected = keyedHash(config.ADMIN_PROXY_SECRET, "vercel-client-ip", `${timestamp}\n${forwarded}`);
    return equalSecret(signature, expected) ? normalizeIp(forwarded) : undefined;
}

export function getClientIp(request: Request, config: AdminConfig) {
    const socketIp = normalizeIp(request.socket.remoteAddress) ?? "unknown";
    if (config.proxy === "fly") {
        const flyIp = normalizeIp(request.get("Fly-Client-IP"));
        const flyEdge = flyIp || request.get("Fly-Request-Id");
        // Fly identifies its immediate peer. Vercel signs the original IP separately.
        return (flyEdge ? verifiedForwardedIp(config, request) : undefined) ?? flyIp ?? socketIp;
    }
    if (config.proxy === "development") return normalizeIp(readForwardedIp(request)) ?? socketIp;
    return socketIp;
}

export function auditIp(config: AdminConfig, request: Request) {
    return keyedHash(config.AUDIT_IP_HMAC_SECRET, "admin-audit-ip", getClientIp(request, config));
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
