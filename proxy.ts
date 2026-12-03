import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { next } from "@vercel/functions";

function isForwardedIp(value: string) {
    return !value.includes("%") && isIP(value) !== 0;
}

export default function proxy(request: Request) {
    const preferred = request.headers.get("x-vercel-forwarded-for")?.trim() ?? "";
    const forwarded = request.headers.get("x-forwarded-for")?.split(",").map((ip) => ip.trim());
    const ip = isForwardedIp(preferred) ? preferred : forwarded?.find(isForwardedIp);
    const secret = process.env.ADMIN_PROXY_SECRET;
    if (!secret || Buffer.byteLength(secret) < 32 || !ip) {
        return Response.json({ error: "admin_proxy_unavailable" }, {
            status: 503,
            headers: { "Cache-Control": "no-store" },
        });
    }

    const timestamp = Math.floor(Date.now() / 1000).toString();
    const proof = createHmac("sha256", secret)
        .update("vercel-client-ip\0")
        .update(`${timestamp}\n${ip}`)
        .digest("base64url");

    const headers = new Headers(request.headers);
    headers.set("X-Vercel-Forwarded-For", ip);
    headers.set("X-Aethelyn-Proxy-Time", timestamp);
    headers.set("X-Aethelyn-Proxy-Proof", proof);

    return next({ request: { headers } });
}
