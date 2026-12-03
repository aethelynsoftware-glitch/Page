import { once } from "node:events";
import { createServer } from "node:http";
import { createApp } from "./app.js";
import { postgresCaseStudies } from "./caseStudies/repository.js";
import { readServerConfig } from "./config.js";
import { createPool } from "./db/pool.js";
import { postgresInquiries } from "./inquiries/repository.js";

const config = readServerConfig(process.env);
const pool = createPool(config.DATABASE_URL);
const app = createApp({
    inquiries: postgresInquiries(pool),
    caseStudies: postgresCaseStudies(pool),
    async checkReadiness() {
        await pool.query("SELECT EXISTS (SELECT 1 FROM inquiries), EXISTS (SELECT 1 FROM case_studies)");
    },
    trustProxyHops: config.TRUST_PROXY_HOPS,
});

const server = createServer({
    headersTimeout: 10_000,
    requestTimeout: 30_000,
    connectionsCheckingInterval: 5_000,
}, app);
try {
    server.listen(config.API_PORT, config.API_HOST);
    await once(server, "listening");
} catch (error) {
    await pool.end();
    throw error;
}
console.info(`API listening on ${config.API_HOST}:${config.API_PORT}`);

function shutdown() {
    const deadline = setTimeout(() => process.exit(1), 15_000);
    deadline.unref();
    server.close((error) => {
        if (error) process.exitCode = 1;
        void pool.end().catch(() => {
            process.exitCode = 1;
        }).finally(() => clearTimeout(deadline));
    });
}

process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);
