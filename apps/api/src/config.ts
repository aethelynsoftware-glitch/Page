import { z } from "zod";

const databaseConfig = z.object({
    DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
});

const serverConfig = databaseConfig.extend({
    API_HOST: z.string().min(1).default("127.0.0.1"),
    API_PORT: z.coerce.number().int().min(1).max(65535).default(3000),
    TRUST_PROXY_HOPS: z.coerce.number().int().min(0).default(0),
});

export function readDatabaseConfig(env: NodeJS.ProcessEnv) {
    return databaseConfig.parse(env);
}

export function readServerConfig(env: NodeJS.ProcessEnv) {
    return serverConfig.parse(env);
}
