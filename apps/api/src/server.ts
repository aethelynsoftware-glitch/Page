import { once } from "node:events";
import { createApplication } from "./application.js";

const { app, config, pool } = createApplication();

const server = app.listen(config.API_PORT, config.API_HOST);
try {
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
