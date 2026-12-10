const { pool } = require("../config/db");

const createClientProfile = async ({ userId, companyName, requirements }, conn = pool) => {
    const [result] = await conn.query(
        `INSERT INTO clients (user_id, company_name, requirements)
         VALUES (?, ?, ?)`,
        [userId, companyName, requirements || null]
    );
    return result.insertId;
};

const updateClientProfileByUserId = async (userId, { companyName, requirements }, conn = pool) => {
    await conn.query(
        `UPDATE clients
         SET company_name = ?, requirements = ?
         WHERE user_id = ?`,
        [companyName, requirements || null, userId]
    );
};

const findClientById = async (clientId, conn = pool) => {
    const [rows] = await conn.query(
        `SELECT
            c.id AS client_id,
            c.user_id,
            u.full_name,
            u.email,
            u.phone,
            c.company_name,
            c.requirements,
            u.role,
            u.account_status,
            u.created_at AS registration_date,
            u.updated_at
         FROM clients c
         INNER JOIN users u ON u.id = c.user_id
         WHERE c.id = ?
         LIMIT 1`,
        [clientId]
    );
    return rows[0] || null;
};

const findClientByUserId = async (userId, conn = pool) => {
    const [rows] = await conn.query(
        `SELECT
            c.id AS client_id,
            c.user_id,
            u.full_name,
            u.email,
            u.phone,
            c.company_name,
            c.requirements,
            u.role,
            u.account_status,
            u.created_at AS registration_date,
            u.updated_at
         FROM clients c
         INNER JOIN users u ON u.id = c.user_id
         WHERE c.user_id = ?
         LIMIT 1`,
        [userId]
    );
    return rows[0] || null;
};

const SORT_MAP = {
    newest: "u.created_at DESC",
    oldest: "u.created_at ASC",
    name: "u.full_name ASC",
    company: "c.company_name ASC"
};

const listClients = async ({ search = "", status = "", sort = "newest", page = 1, limit = 10 } = {}, conn = pool) => {
    const conditions = ["u.role = 'CLIENT'"];
    const params = [];

    if (search) {
        const like = `%${search}%`;
        conditions.push("(u.full_name LIKE ? OR u.email LIKE ? OR c.company_name LIKE ?)");
        params.push(like, like, like);
    }

    if (status) {
        conditions.push("u.account_status = ?");
        params.push(status.toUpperCase());
    }

    const whereClause = `WHERE ${conditions.join(" AND ")}`;
    const orderClause = SORT_MAP[sort] || SORT_MAP.newest;
    const safeLimit = Math.min(Math.max(Number(limit) || 10, 1), 100);
    const safePage = Math.max(Number(page) || 1, 1);
    const offset = (safePage - 1) * safeLimit;

    const [[countRow]] = await conn.query(
        `SELECT COUNT(*) AS total
         FROM clients c
         INNER JOIN users u ON u.id = c.user_id
         ${whereClause}`,
        params
    );

    const [rows] = await conn.query(
        `SELECT
            c.id AS client_id,
            c.user_id,
            u.full_name,
            u.email,
            u.phone,
            c.company_name,
            c.requirements,
            u.account_status,
            u.created_at AS registration_date,
            u.updated_at
         FROM clients c
         INNER JOIN users u ON u.id = c.user_id
         ${whereClause}
         ORDER BY ${orderClause}
         LIMIT ? OFFSET ?`,
        [...params, safeLimit, offset]
    );

    return {
        items: rows,
        pagination: {
            total: countRow.total,
            page: safePage,
            limit: safeLimit,
            totalPages: Math.ceil(countRow.total / safeLimit) || 1
        }
    };
};

const findClientHistory = async (clientId, userId, conn = pool) => {
    const [projects] = await conn.query(
        `SELECT id, project_code, title, status, priority, progress_percentage,
                start_date, expected_completion_date, budget, created_at
         FROM projects
         WHERE client_id = ?
         ORDER BY created_at DESC`,
        [clientId]
    );

    const [appointments] = await conn.query(
        `SELECT a.id, a.booking_reference, a.project_id, p.title AS project_title,
                a.appointment_date, a.start_time, a.end_time, a.meeting_type, a.status, a.created_at
         FROM appointments a
         LEFT JOIN projects p ON p.id = a.project_id
         WHERE a.client_id = ?
         ORDER BY a.appointment_date DESC, a.start_time DESC`,
        [clientId]
    );

    const [activities] = await conn.query(
        `SELECT al.id, al.action, al.entity_type, al.entity_id, al.description, al.created_at,
                u.full_name AS actor
         FROM activity_logs al
         LEFT JOIN users u ON u.id = al.user_id
         WHERE (al.entity_type = 'client' AND al.entity_id = ?)
            OR al.user_id = ?
         ORDER BY al.created_at DESC
         LIMIT 20`,
        [clientId, userId]
    );

    return { projects, appointments, activities };
};

const deleteClientUserById = async (userId, conn = pool) => {
    const [result] = await conn.query(`DELETE FROM users WHERE id = ? AND role = 'CLIENT'`, [userId]);
    return result.affectedRows > 0;
};

module.exports = {
    createClientProfile,
    updateClientProfileByUserId,
    findClientById,
    findClientByUserId,
    listClients,
    findClientHistory,
    deleteClientUserById
};
