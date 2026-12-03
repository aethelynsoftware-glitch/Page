import { createCipheriv, createDecipheriv, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { SignJWT, jwtVerify } from "jose";
import { z } from "zod";

export const BCRYPT_COST = 12;
export const ACCESS_SECONDS = 15 * 60;
export const SESSION_SECONDS = 7 * 24 * 60 * 60;
export const emailSchema = z.string().trim().max(254).toLowerCase().pipe(z.email());
export const passwordSchema = z.string().min(1).refine((value) => Buffer.byteLength(value) <= 72);

const issuer = "aethelyn-api";
const audience = "aethelyn-admin";
const base32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const tokenClaims = z.object({ sid: z.uuid(), sub: z.uuid() });

export function equalSecret(left: string, right: string): boolean {
    const a = Buffer.from(left);
    const b = Buffer.from(right);
    return a.length === b.length && timingSafeEqual(a, b);
}

export function keyedHash(key: string, context: string, value: string): string {
    return createHmac("sha256", key).update(context).update("\0").update(value).digest("base64url");
}

export async function signAccessToken(key: string, adminId: string, sessionId: string) {
    return new SignJWT({ sid: sessionId })
        .setProtectedHeader({ alg: "HS256", typ: "at+jwt" })
        .setIssuer(issuer)
        .setAudience(audience)
        .setSubject(adminId)
        .setIssuedAt()
        .setExpirationTime(`${ACCESS_SECONDS}s`)
        .sign(Buffer.from(key));
}

export async function verifyAccessToken(key: string, token: string | undefined) {
    if (!token) return undefined;
    try {
        const { payload } = await jwtVerify(token, Buffer.from(key), {
            algorithms: ["HS256"], issuer, audience, typ: "at+jwt", maxTokenAge: ACCESS_SECONDS,
            requiredClaims: ["exp", "iat", "sid", "sub"],
        });
        return tokenClaims.parse(payload);
    } catch {
        return undefined;
    }
}

export function normalizeTotpSecret(value: string): string {
    const normalized = value.toUpperCase().replace(/=+$/, "");
    if (!/^[A-Z2-7]{32,64}$/.test(normalized)) {
        throw new Error("ADMIN_TOTP_SECRET must be a Base32 secret with at least 160 bits");
    }
    return normalized;
}

export function encryptTotp(secret: string, key: string, email: string): string {
    const iv = randomBytes(12);
    const cipher = createCipheriv("aes-256-gcm", Buffer.from(key, "hex"), iv);
    cipher.setAAD(Buffer.from(email));
    const data = Buffer.concat([cipher.update(secret, "utf8"), cipher.final()]);
    return ["v1", iv.toString("base64url"), cipher.getAuthTag().toString("base64url"), data.toString("base64url")].join(".");
}

export function decryptTotp(encrypted: string, key: string, email: string): string {
    const [version, iv, tag, data] = encrypted.split(".");
    if (version !== "v1" || !iv || !tag || !data) throw new Error("Invalid encrypted TOTP secret");
    const decipher = createDecipheriv("aes-256-gcm", Buffer.from(key, "hex"), Buffer.from(iv, "base64url"));
    decipher.setAAD(Buffer.from(email));
    decipher.setAuthTag(Buffer.from(tag, "base64url"));
    return Buffer.concat([decipher.update(Buffer.from(data, "base64url")), decipher.final()]).toString("utf8");
}

function decodeBase32(secret: string): Buffer {
    let pending = 0;
    let count = 0;
    const output: number[] = [];
    for (const character of normalizeTotpSecret(secret)) {
        pending = (pending << 5) | base32.indexOf(character);
        count += 5;
        if (count >= 8) {
            count -= 8;
            output.push((pending >> count) & 255);
        }
    }
    return Buffer.from(output);
}

export function matchingTotpStep(secret: string, code: string | undefined, now = Date.now()) {
    if (!code) return undefined;
    const key = decodeBase32(secret);
    const step = Math.floor(now / 30_000);
    for (const offset of [0, -1, 1]) {
        const counter = Buffer.alloc(8);
        counter.writeBigUInt64BE(BigInt(step + offset));
        const digest = createHmac("sha1", key).update(counter).digest();
        const index = digest.readUInt8(19) & 15;
        const candidate = ((digest.readUInt32BE(index) & 0x7fffffff) % 1_000_000).toString().padStart(6, "0");
        if (equalSecret(candidate, code)) return step + offset;
    }
    return undefined;
}
