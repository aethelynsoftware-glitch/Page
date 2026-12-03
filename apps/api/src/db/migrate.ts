import { readFile, readdir } from "node:fs/promises";
import { readDatabaseConfig } from "../config.js";
import { createPool } from "./pool.js";

const migrations = new URL("../../migrations/", import.meta.url);
const filenames = (await readdir(migrations)).filter((name) => /^\d+_.+\.sql$/.test(name)).sort();
const pool = createPool(readDatabaseConfig(process.env).DATABASE_URL);

try {
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        await client.query("SELECT pg_advisory_xact_lock($1)", [7_143_911]);
        await client.query(`
            CREATE TABLE IF NOT EXISTS schema_migrations (
                filename text PRIMARY KEY,
                applied_at timestamptz NOT NULL DEFAULT now()
            )
        `);

        const { rows } = await client.query<{ filename: string }>("SELECT filename FROM schema_migrations");
        const applied = new Set(rows.map(({ filename }) => filename));

        for (const filename of filenames) {
            if (applied.has(filename)) continue;
            await client.query(await readFile(new URL(filename, migrations), "utf8"));
            await client.query("INSERT INTO schema_migrations (filename) VALUES ($1)", [filename]);
        }
        await client.query("COMMIT");
        console.info("Database migrations are up to date");
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
} finally {
    await pool.end();
}
