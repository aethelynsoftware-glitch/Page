import { z } from "zod";

const databaseConfig = z.object({
    DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
});

const nodeEnvironment = z.enum(["development", "test", "production"]).default("development");
const port = z.coerce.number().int().min(1).max(65535);
const httpsOrigin = z.string().refine(
    (value) => value.startsWith("https://") && !value.includes("*") && URL.canParse(value)
        && new URL(value).origin === value,
    "Expected one exact HTTPS origin without wildcards, a path, a query, a fragment, or credentials",
);
const serverConfig = databaseConfig.extend({
    API_HOST: z.string().trim().min(1).optional(),
    API_PORT: port.default(3000),
    PORT: port.optional(),
    TRUST_PROXY_HOPS: z.coerce.number().int().min(0).default(0),
    CORS_ORIGIN: httpsOrigin.optional(),
});

export function readDatabaseConfig(env: NodeJS.ProcessEnv) {
    return databaseConfig.parse(env);
}

export function readServerConfig(env: NodeJS.ProcessEnv) {
    const production = nodeEnvironment.parse(env.NODE_ENV) === "production";
    const { API_HOST, API_PORT, PORT, ...config } = serverConfig.parse({
        ...env,
        PORT: production ? env.PORT : undefined,
    });

    return {
        ...config,
        API_HOST: API_HOST ?? (production ? "0.0.0.0" : "127.0.0.1"),
        API_PORT: PORT ?? API_PORT,
    };
}
