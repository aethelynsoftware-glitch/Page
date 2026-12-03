import { createApp } from "./createApp.js";
import { readServerConfig } from "./config.js";
import { createPool } from "./db/pool.js";
import { postgresCaseStudies } from "./caseStudies/repository.js";
import { postgresInquiries } from "./inquiries/repository.js";

export function createApplication(env: NodeJS.ProcessEnv = process.env) {
    const config = readServerConfig(env);
    const pool = createPool(config.DATABASE_URL);
    const app = createApp({
        inquiries: postgresInquiries(pool),
        caseStudies: postgresCaseStudies(pool),
        async checkReadiness() {
            await pool.query("SELECT EXISTS (SELECT 1 FROM inquiries), EXISTS (SELECT 1 FROM case_studies)");
        },
        trustProxyHops: config.TRUST_PROXY_HOPS,
        corsOrigin: config.CORS_ORIGIN,
    });

    return { app, config, pool };
}
