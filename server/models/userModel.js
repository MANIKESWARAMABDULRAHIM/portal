const { pool } = require("../config/db");

const SAFE_USER_SELECT = `
    u.id,
    u.full_name,
    u.email,
    u.phone,
    u.role,
    u.account_status,
    u.created_at,
    u.updated_at,
    c.id AS client_id,
    c.company_name,
    c.requirements
`;

const findByEmailWithAuth = async (email, conn = pool) => {
    const [rows] = await conn.query(
        `SELECT u.id, u.full_name, u.email, u.phone, u.password_hash, u.role, u.account_status,
                u.created_at, u.updated_at,
                c.id AS client_id, c.company_name, c.requirements
         FROM users u
         LEFT JOIN clients c ON c.user_id = u.id
         WHERE u.email = ?
         LIMIT 1`,
        [email]
    );
    return rows[0] || null;
};

const findSafeById = async (id, conn = pool) => {
    const [rows] = await conn.query(
        `SELECT ${SAFE_USER_SELECT}
         FROM users u
         LEFT JOIN clients c ON c.user_id = u.id
         WHERE u.id = ?
         LIMIT 1`,
        [id]
    );
    return rows[0] || null;
};

const findAuthById = async (id, conn = pool) => {
    const [rows] = await conn.query(
        `SELECT id, email, password_hash, role, account_status
         FROM users
         WHERE id = ?
         LIMIT 1`,
        [id]
    );
    return rows[0] || null;
};

const findAllAdmins = async (conn = pool) => {
    const [rows] = await conn.query(
        `SELECT id, full_name, email
         FROM users
         WHERE role = 'ADMIN' AND account_status IN ('ACTIVE', 'APPROVED')`
    );
    return rows;
};

const createUser = async ({ fullName, email, phone, passwordHash, role, accountStatus }, conn = pool) => {
    const [result] = await conn.query(
        `INSERT INTO users (full_name, email, phone, password_hash, role, account_status)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [fullName, email, phone || null, passwordHash, role, accountStatus]
    );
    return result.insertId;
};

const updateUserProfile = async (userId, { fullName, email = null, phone }, conn = pool) => {
    if (email) {
        await conn.query(
            `UPDATE users
             SET full_name = ?, email = ?, phone = ?
             WHERE id = ?`,
            [fullName, email, phone || null, userId]
        );
    } else {
        await conn.query(
            `UPDATE users
             SET full_name = ?, phone = ?
             WHERE id = ?`,
            [fullName, phone || null, userId]
        );
    }
};

const updatePasswordHash = async (userId, passwordHash, conn = pool) => {
    await conn.query(
        `UPDATE users
         SET password_hash = ?
         WHERE id = ?`,
        [passwordHash, userId]
    );
};

const updateAccountStatus = async (userId, accountStatus, conn = pool) => {
    const [result] = await conn.query(
        `UPDATE users
         SET account_status = ?
         WHERE id = ?`,
        [accountStatus, userId]
    );
    return result.affectedRows > 0;
};

module.exports = {
    findByEmailWithAuth,
    findSafeById,
    findAuthById,
    findAllAdmins,
    createUser,
    updateUserProfile,
    updatePasswordHash,
    updateAccountStatus
};
