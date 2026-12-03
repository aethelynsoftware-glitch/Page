import { createAdminAuth } from "./admin/auth.js";
import { readAdminConfig } from "./admin/config.js";
import { createAdminRouter } from "./admin/routes.js";
import { createApp } from "./createApp.js";
import { readServerConfig } from "./config.js";
import { createPool } from "./db/pool.js";
import { postgresCaseStudies } from "./caseStudies/repository.js";
import { postgresInquiries } from "./inquiries/repository.js";

export function createApplication(env: NodeJS.ProcessEnv = process.env) {
    const config = readServerConfig(env);
    const adminConfig = readAdminConfig(env);
    const pool = createPool(config.DATABASE_URL);
    const adminAuth = adminConfig && createAdminAuth(pool, adminConfig);
    const app = createApp({
        inquiries: postgresInquiries(pool),
        caseStudies: postgresCaseStudies(pool),
        async checkReadiness() {
            await pool.query("SELECT EXISTS (SELECT 1 FROM inquiries), EXISTS (SELECT 1 FROM case_studies)");
            if (adminConfig) {
                await pool.query(`
                    SELECT EXISTS (SELECT 1 FROM admin_users), EXISTS (SELECT 1 FROM admin_sessions),
                        EXISTS (SELECT 1 FROM refresh_tokens), EXISTS (SELECT 1 FROM admin_login_limits),
                        EXISTS (SELECT 1 FROM admin_audit_logs)
                `);
            }
        },
        trustProxyHops: config.TRUST_PROXY_HOPS,
        corsOrigin: config.CORS_ORIGIN,
        adminAuth,
        adminRouter: adminConfig && adminAuth && createAdminRouter(pool, adminAuth, adminConfig),
    });

    return { app, config, pool };
}
