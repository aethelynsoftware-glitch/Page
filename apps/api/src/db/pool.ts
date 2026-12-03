import { Pool } from "pg";

export function createPool(connectionString: string) {
    const pool = new Pool({
        connectionString,
        connectionTimeoutMillis: 3_000,
        statement_timeout: 10_000,
    });

    pool.on("error", (error) => {
        console.error("Idle database connection failed", { code: "code" in error ? error.code : undefined });
    });

    return pool;
}
