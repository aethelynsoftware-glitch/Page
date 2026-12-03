import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import { readDatabaseConfig } from "../config.js";
import { createPool } from "../db/pool.js";
import { BCRYPT_COST, emailSchema, encryptTotp, normalizeTotpSecret, passwordSchema } from "./crypto.js";
import { transaction } from "./store.js";

async function seed(env: NodeJS.ProcessEnv, args: string[]) {
    if (args.length > 1 || (args.length === 1 && args[0] !== "--disable-totp")) {
        throw new Error("Usage: npm run admin:seed [-- --disable-totp]");
    }
    const disableTotp = args[0] === "--disable-totp";
    const email = emailSchema.safeParse(env.ADMIN_EMAIL);
    const password = passwordSchema.safeParse(env.ADMIN_INITIAL_PASSWORD);
    if (!email.success) throw new Error("Set ADMIN_EMAIL to a valid email address");
    if (!password.success || password.data.length < 12) {
        throw new Error("Set ADMIN_INITIAL_PASSWORD to at least 12 characters and at most 72 UTF-8 bytes");
    }

    let encryptedTotp: string | null = null;
    if (env.ADMIN_TOTP_SECRET !== undefined) {
        if (disableTotp) throw new Error("Unset ADMIN_TOTP_SECRET when using --disable-totp");
        const key = env.TOTP_ENCRYPTION_KEY;
        if (!key || !/^[\da-fA-F]{64}$/.test(key)) {
            throw new Error("Set TOTP_ENCRYPTION_KEY to a 32-byte key encoded as 64 hexadecimal characters");
        }
        encryptedTotp = encryptTotp(normalizeTotpSecret(env.ADMIN_TOTP_SECRET), key, email.data);
    }

    const { DATABASE_URL } = readDatabaseConfig(env);
    const pool = createPool(DATABASE_URL);
    try {
        const hash = await bcrypt.hash(password.data, BCRYPT_COST);
        await transaction(pool, async (client) => {
            const { rows } = await client.query<{ id: string }>(`
                INSERT INTO admin_users AS existing (id, email, password_hash, totp_secret_encrypted)
                VALUES ($1, $2, $3, $4)
                ON CONFLICT (email) DO UPDATE SET
                    password_hash = EXCLUDED.password_hash,
                    totp_secret_encrypted = CASE WHEN $5 THEN EXCLUDED.totp_secret_encrypted ELSE existing.totp_secret_encrypted END,
                    totp_last_step = CASE WHEN $5 THEN NULL ELSE existing.totp_last_step END
                RETURNING id
            `, [randomUUID(), email.data, hash, encryptedTotp, disableTotp || encryptedTotp !== null]);
            if (!rows[0]) throw new Error("Administrator could not be saved");
            await client.query(`
                UPDATE admin_sessions SET revoked_at = CURRENT_TIMESTAMP
                WHERE admin_id = $1 AND revoked_at IS NULL
            `, [rows[0].id]);
        });
        console.info("Administrador guardado y sesiones anteriores revocadas.");
    } finally {
        await pool.end();
    }
}

try {
    await seed(process.env, process.argv.slice(2));
} catch (error) {
    if (error instanceof Error && !Object.hasOwn(error, "code") && !Object.hasOwn(error, "issues")) {
        console.error(error.message);
    } else {
        console.error("No se pudo guardar el administrador. Verifica la conexión y las migraciones.");
    }
    process.exitCode = 1;
}
