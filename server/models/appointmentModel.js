const { pool } = require("../config/db");

const BASE_APPOINTMENT_SELECT = `
    a.id,
    a.booking_reference,
    a.client_id,
    u.id AS client_user_id,
    u.full_name AS client_name,
    u.email,
    u.phone,
    c.company_name,
    a.project_id,
    p.title AS project_title,
    a.appointment_date,
    a.start_time,
    a.end_time,
    a.meeting_type,
    a.message,
    a.status,
    a.admin_notes,
    a.rejection_reason,
    a.created_at,
    a.updated_at
`;

const listAppointments = async ({ clientId = null, status = "", date = "", search = "", page = 1, limit = 25 } = {}, conn = pool) => {
    const conditions = [];
    const params = [];

    if (clientId) {
        conditions.push("a.client_id = ?");
        params.push(Number(clientId));
    }
    if (status) {
        conditions.push("a.status = ?");
        params.push(status.toUpperCase());
    }
    if (date) {
        conditions.push("a.appointment_date = ?");
        params.push(date);
    }
    if (search) {
        const like = `%${search}%`;
        conditions.push(
            "(a.booking_reference LIKE ? OR u.full_name LIKE ? OR c.company_name LIKE ? OR COALESCE(p.title, '') LIKE ?)"
        );
        params.push(like, like, like, like);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
    const safeLimit = Math.min(Math.max(Number(limit) || 25, 1), 100);
    const safePage = Math.max(Number(page) || 1, 1);
    const offset = (safePage - 1) * safeLimit;

    const [[countRow]] = await conn.query(
        `SELECT COUNT(*) AS total
         FROM appointments a
         INNER JOIN clients c ON c.id = a.client_id
         INNER JOIN users u ON u.id = c.user_id
         LEFT JOIN projects p ON p.id = a.project_id
         ${whereClause}`,
        params
    );

    const [rows] = await conn.query(
        `SELECT ${BASE_APPOINTMENT_SELECT}
         FROM appointments a
         INNER JOIN clients c ON c.id = a.client_id
         INNER JOIN users u ON u.id = c.user_id
         LEFT JOIN projects p ON p.id = a.project_id
         ${whereClause}
         ORDER BY a.appointment_date DESC, a.start_time DESC, a.id DESC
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

const findAppointmentById = async (appointmentId, conn = pool) => {
    const [rows] = await conn.query(
        `SELECT ${BASE_APPOINTMENT_SELECT}
         FROM appointments a
         INNER JOIN clients c ON c.id = a.client_id
         INNER JOIN users u ON u.id = c.user_id
         LEFT JOIN projects p ON p.id = a.project_id
         WHERE a.id = ?
         LIMIT 1`,
        [appointmentId]
    );
    return rows[0] || null;
};

const findAppointmentForUpdate = async (appointmentId, conn) => {
    const [rows] = await conn.query(
        `SELECT a.*, c.user_id AS client_user_id, c.company_name, u.full_name AS client_name
         FROM appointments a
         INNER JOIN clients c ON c.id = a.client_id
         INNER JOIN users u ON u.id = c.user_id
         WHERE a.id = ?
         FOR UPDATE`,
        [appointmentId]
    );
    return rows[0] || null;
};

const findApprovedSlotConflict = async ({ date, startTime, excludeId = null }, conn = pool, forUpdate = false) => {
    const lockClause = forUpdate ? " FOR UPDATE" : "";
    const params = [date, startTime];
    let excludeSql = "";
    if (excludeId) {
        excludeSql = " AND id <> ?";
        params.push(excludeId);
    }

    const [rows] = await conn.query(
        `SELECT id, booking_reference
         FROM appointments
         WHERE appointment_date = ? AND start_time = ? AND status = 'APPROVED'${excludeSql}
         LIMIT 1${lockClause}`,
        params
    );
    return rows[0] || null;
};

const findApprovedSlotsByDate = async (date, conn = pool) => {
    const [rows] = await conn.query(
        `SELECT start_time
         FROM appointments
         WHERE appointment_date = ? AND status = 'APPROVED'`,
        [date]
    );
    return rows.map((r) => r.start_time);
};

const createAppointment = async (data, conn = pool) => {
    const [result] = await conn.query(
        `INSERT INTO appointments
         (booking_reference, client_id, project_id, appointment_date, start_time, end_time, meeting_type, message, status, confirmed_slot_key)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'PENDING', NULL)`,
        [
            data.booking_reference,
            data.client_id,
            data.project_id || null,
            data.appointment_date,
            data.start_time,
            data.end_time,
            data.meeting_type,
            data.message || null
        ]
    );
    return result.insertId;
};

const updateAppointmentState = async (
    appointmentId,
    { status, adminNotes = undefined, rejectionReason = undefined, confirmedSlotKey = null, appointmentDate = undefined, startTime = undefined, endTime = undefined },
    conn = pool
) => {
    const updates = ["status = ?", "confirmed_slot_key = ?"];
    const params = [status, confirmedSlotKey];

    if (adminNotes !== undefined) {
        updates.push("admin_notes = ?");
        params.push(adminNotes);
    }
    if (rejectionReason !== undefined) {
        updates.push("rejection_reason = ?");
        params.push(rejectionReason);
    }
    if (appointmentDate !== undefined) {
        updates.push("appointment_date = ?");
        params.push(appointmentDate);
    }
    if (startTime !== undefined) {
        updates.push("start_time = ?");
        params.push(startTime);
    }
    if (endTime !== undefined) {
        updates.push("end_time = ?");
        params.push(endTime);
    }

    params.push(appointmentId);
    await conn.query(`UPDATE appointments SET ${updates.join(", ")} WHERE id = ?`, params);
};

module.exports = {
    listAppointments,
    findAppointmentById,
    findAppointmentForUpdate,
    findApprovedSlotConflict,
    findApprovedSlotsByDate,
    createAppointment,
    updateAppointmentState
};
