const { pool } = require("../config/db");

const createNotification = async (
    { userId, title, message, notificationType, relatedEntityType = null, relatedEntityId = null },
    conn = pool
) => {
    const [result] = await conn.query(
        `INSERT INTO notifications
         (user_id, title, message, notification_type, related_entity_type, related_entity_id)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [userId, title, message, notificationType, relatedEntityType, relatedEntityId]
    );
    return result.insertId;
};

const logActivity = async (
    { userId = null, action, entityType, entityId = null, description = null },
    conn = pool
) => {
    await conn.query(
        `INSERT INTO activity_logs (user_id, action, entity_type, entity_id, description)
         VALUES (?, ?, ?, ?, ?)`,
        [userId, action, entityType, entityId, description]
    );
};

const listByUserId = async (userId, { unreadOnly = false, page = 1, limit = 25 } = {}, conn = pool) => {
    const safeLimit = Math.min(Math.max(Number(limit) || 25, 1), 100);
    const safePage = Math.max(Number(page) || 1, 1);
    const offset = (safePage - 1) * safeLimit;

    const where = unreadOnly ? "WHERE user_id = ? AND is_read = FALSE" : "WHERE user_id = ?";
    const [[countRow]] = await conn.query(`SELECT COUNT(*) AS total FROM notifications ${where}`, [userId]);
    const [[unreadRow]] = await conn.query(
        `SELECT COUNT(*) AS unreadCount FROM notifications WHERE user_id = ? AND is_read = FALSE`,
        [userId]
    );

    const [rows] = await conn.query(
        `SELECT id, user_id, title, message, notification_type, is_read,
                related_entity_type, related_entity_id, created_at
         FROM notifications
         ${where}
         ORDER BY created_at DESC, id DESC
         LIMIT ? OFFSET ?`,
        [userId, safeLimit, offset]
    );

    return {
        items: rows.map((r) => ({ ...r, is_read: Boolean(r.is_read) })),
        unreadCount: unreadRow.unreadCount,
        pagination: {
            total: countRow.total,
            page: safePage,
            limit: safeLimit,
            totalPages: Math.ceil(countRow.total / safeLimit) || 1
        }
    };
};

const markAsRead = async (notificationId, userId, conn = pool) => {
    const [result] = await conn.query(
        `UPDATE notifications
         SET is_read = TRUE
         WHERE id = ? AND user_id = ?`,
        [notificationId, userId]
    );
    return result.affectedRows > 0;
};

const markAllAsRead = async (userId, conn = pool) => {
    const [result] = await conn.query(
        `UPDATE notifications
         SET is_read = TRUE
         WHERE user_id = ? AND is_read = FALSE`,
        [userId]
    );
    return result.affectedRows;
};

module.exports = {
    createNotification,
    logActivity,
    listByUserId,
    markAsRead,
    markAllAsRead
};
