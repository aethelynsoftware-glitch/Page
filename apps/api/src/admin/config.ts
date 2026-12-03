import { z } from "zod";

const secret = z.string().refine((value) => Buffer.byteLength(value) >= 32);
const authConfig = z.object({
    ADMIN_ORIGIN: z.string(),
    JWT_SECRET: secret,
    JWT_REFRESH_SECRET: secret,
    AUDIT_IP_HMAC_SECRET: secret,
    ADMIN_PROXY_SECRET: secret.optional(),
    TOTP_ENCRYPTION_KEY: z.string().regex(/^[\da-fA-F]{64}$/).optional(),
    ADMIN_TRUST_PROXY: z.enum(["fly", "development"]).optional(),
});

export function readAdminConfig(env: NodeJS.ProcessEnv) {
    if (!Object.keys(authConfig.shape).some((key) => env[key] !== undefined)) return undefined;

    const result = authConfig.safeParse(env);
    if (!result.success) {
        throw new Error(`Invalid administrator settings: ${result.error.issues.map((issue) => issue.path.join(".")).join(", ")}`);
    }

    const config = result.data;
    const production = env.NODE_ENV === "production";
    const origin = URL.canParse(config.ADMIN_ORIGIN) ? new URL(config.ADMIN_ORIGIN) : undefined;
    const localHttp = origin?.protocol === "http:" && !production
        && ["localhost", "127.0.0.1", "[::1]"].includes(origin.hostname);
    if (!origin || origin.origin !== config.ADMIN_ORIGIN || origin.origin.includes("*")
        || (origin.protocol !== "https:" && !localHttp)) {
        throw new Error("ADMIN_ORIGIN must be an exact HTTPS origin or a development loopback HTTP origin");
    }

    const secrets = [config.JWT_SECRET, config.JWT_REFRESH_SECRET, config.AUDIT_IP_HMAC_SECRET];
    if (config.ADMIN_PROXY_SECRET) secrets.push(config.ADMIN_PROXY_SECRET);
    if (new Set(secrets).size !== secrets.length) {
        throw new Error("Administrator signing and auditing secrets must be distinct");
    }
    if (production && config.ADMIN_TRUST_PROXY === "development") {
        throw new Error("Development proxy trust cannot be enabled in production");
    }

    return {
        ...config,
        proxy: config.ADMIN_TRUST_PROXY ?? (production && env.FLY_APP_NAME ? "fly" : undefined),
    };
}

export type AdminConfig = NonNullable<ReturnType<typeof readAdminConfig>>;
