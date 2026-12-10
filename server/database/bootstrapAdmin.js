const path = require("path");
const bcrypt = require("bcrypt");
require("dotenv").config({ path: path.resolve(__dirname, "..", ".env") });
const { pool, withTransaction } = require("../config/db");

/**
 * Development-only Admin bootstrap/reset script.
 * Reads DEV_ADMIN_EMAIL and DEV_ADMIN_PASSWORD from environment variables.
 * Never runs in production and never creates duplicate Admin accounts.
 */
async function bootstrapAdmin() {
    if (process.env.NODE_ENV === "production") {
        throw new Error("Development Admin bootstrap is disabled in production.");
    }

    const email = (process.env.DEV_ADMIN_EMAIL || "").trim().toLowerCase();
    const password = process.env.DEV_ADMIN_PASSWORD || "";
    const fullName = (process.env.DEV_ADMIN_NAME || "BIT-BREAK Administrator").trim();
    const shouldReset =
        process.argv.includes("--reset") ||
        String(process.env.DEV_ADMIN_RESET_PASSWORD || "").toLowerCase() === "true";

    if (!email || !password) {
        throw new Error(
            "DEV_ADMIN_EMAIL and DEV_ADMIN_PASSWORD must be configured in server/.env for development bootstrap."
        );
    }

    if (password.length < 6) {
        throw new Error("DEV_ADMIN_PASSWORD must be at least 6 characters.");
    }

    const passwordHash = await bcrypt.hash(password, 12);

    await withTransaction(async (conn) => {
        const [existing] = await conn.query(
            `SELECT id, email, role, account_status FROM users WHERE email = ? LIMIT 1`,
            [email]
        );

        if (existing.length === 0) {
            const [res] = await conn.query(
                `INSERT INTO users (full_name, email, phone, password_hash, role, account_status)
                 VALUES (?, ?, ?, ?, 'ADMIN', 'ACTIVE')`,
                [fullName, email, null, passwordHash]
            );
            await conn.query(
                `INSERT INTO activity_logs (user_id, action, entity_type, entity_id, description)
                 VALUES (?, 'ADMIN_BOOTSTRAPPED', 'user', ?, ?)`,
                [res.insertId, res.insertId, `Development admin bootstrapped for ${email}.`]
            );
            console.log(`Development Admin created: ${email} (role=ADMIN, status=ACTIVE).`);
            return;
        }

        const row = existing[0];
        if (shouldReset) {
            await conn.query(
                `UPDATE users
                 SET full_name = ?, password_hash = ?, role = 'ADMIN', account_status = 'ACTIVE'
                 WHERE id = ?`,
                [fullName, passwordHash, row.id]
            );
            await conn.query(
                `INSERT INTO activity_logs (user_id, action, entity_type, entity_id, description)
                 VALUES (?, 'ADMIN_PASSWORD_RESET', 'user', ?, ?)`,
                [row.id, row.id, `Development admin credentials verified/reset for ${email}.`]
            );
            console.log(`Development Admin updated & password reset: ${email} (role=ADMIN, status=ACTIVE).`);
        } else {
            await conn.query(
                `UPDATE users SET role = 'ADMIN', account_status = 'ACTIVE' WHERE id = ?`,
                [row.id]
            );
            console.log(
                `Development Admin already exists: ${email} (role=ADMIN, status=ACTIVE). Pass --reset or set DEV_ADMIN_RESET_PASSWORD=true to update password.`
            );
        }
    });
}

if (require.main === module) {
    bootstrapAdmin()
        .then(() => pool.end())
        .catch(async (err) => {
            console.error("Admin bootstrap failed:", err.message);
            await pool.end();
            process.exit(1);
        });
}

module.exports = { bootstrapAdmin };
