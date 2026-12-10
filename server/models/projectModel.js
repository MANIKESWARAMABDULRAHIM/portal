const { pool } = require("../config/db");

const BASE_PROJECT_SELECT = `
    p.id,
    p.project_code,
    p.client_id,
    u.id AS client_user_id,
    u.full_name AS client_name,
    u.email AS client_email,
    c.company_name,
    p.title,
    p.description,
    p.requirements,
    p.start_date,
    p.expected_completion_date,
    p.budget,
    p.priority,
    p.status,
    p.progress_percentage,
    p.created_at,
    p.updated_at
`;

const listProjects = async ({ search = "", status = "", priority = "", clientId = null, page = 1, limit = 25 } = {}, conn = pool) => {
    const conditions = [];
    const params = [];

    if (clientId) {
        conditions.push("p.client_id = ?");
        params.push(Number(clientId));
    }
    if (status) {
        conditions.push("p.status = ?");
        params.push(status.toUpperCase());
    }
    if (priority) {
        conditions.push("p.priority = ?");
        params.push(priority.toUpperCase());
    }
    if (search) {
        const like = `%${search}%`;
        conditions.push("(p.title LIKE ? OR p.project_code LIKE ? OR u.full_name LIKE ? OR c.company_name LIKE ?)");
        params.push(like, like, like, like);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
    const safeLimit = Math.min(Math.max(Number(limit) || 25, 1), 100);
    const safePage = Math.max(Number(page) || 1, 1);
    const offset = (safePage - 1) * safeLimit;

    const [[countRow]] = await conn.query(
        `SELECT COUNT(*) AS total
         FROM projects p
         INNER JOIN clients c ON c.id = p.client_id
         INNER JOIN users u ON u.id = c.user_id
         ${whereClause}`,
        params
    );

    const [rows] = await conn.query(
        `SELECT ${BASE_PROJECT_SELECT}
         FROM projects p
         INNER JOIN clients c ON c.id = p.client_id
         INNER JOIN users u ON u.id = c.user_id
         ${whereClause}
         ORDER BY p.created_at DESC, p.id DESC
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

const findProjectById = async (projectId, conn = pool) => {
    const [rows] = await conn.query(
        `SELECT ${BASE_PROJECT_SELECT}
         FROM projects p
         INNER JOIN clients c ON c.id = p.client_id
         INNER JOIN users u ON u.id = c.user_id
         WHERE p.id = ?
         LIMIT 1`,
        [projectId]
    );
    return rows[0] || null;
};

const findAssignmentsByProjectId = async (projectId, conn = pool) => {
    const [rows] = await conn.query(
        `SELECT pa.id, pa.user_id, u.full_name, u.email, u.role, pa.assigned_at
         FROM project_assignments pa
         INNER JOIN users u ON u.id = pa.user_id
         WHERE pa.project_id = ?
         ORDER BY pa.assigned_at ASC`,
        [projectId]
    );
    return rows;
};

const findMilestonesByProjectId = async (projectId, conn = pool) => {
    const [rows] = await conn.query(
        `SELECT id, project_id, title, description, due_date, status, completed_at, created_at, updated_at
         FROM project_milestones
         WHERE project_id = ?
         ORDER BY due_date IS NULL, due_date ASC, id ASC`,
        [projectId]
    );
    return rows;
};

const findMilestoneById = async (milestoneId, conn = pool) => {
    const [rows] = await conn.query(
        `SELECT id, project_id, title, description, due_date, status, completed_at, created_at, updated_at
         FROM project_milestones
         WHERE id = ?
         LIMIT 1`,
        [milestoneId]
    );
    return rows[0] || null;
};

const findProjectUpdates = async (projectId, conn = pool) => {
    const [rows] = await conn.query(
        `SELECT al.id, al.action, al.description AS note, al.created_at AS date,
                COALESCE(u.full_name, 'System') AS author
         FROM activity_logs al
         LEFT JOIN users u ON u.id = al.user_id
         WHERE al.entity_type = 'project' AND al.entity_id = ?
         ORDER BY al.created_at DESC
         LIMIT 25`,
        [projectId]
    );
    return rows;
};

const createProject = async (data, conn = pool) => {
    const [result] = await conn.query(
        `INSERT INTO projects
         (project_code, client_id, title, description, requirements, start_date, expected_completion_date, budget, priority, status, progress_percentage)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
            data.project_code,
            data.client_id,
            data.title,
            data.description || null,
            data.requirements || null,
            data.start_date || null,
            data.expected_completion_date || null,
            data.budget ?? 0,
            data.priority || "MEDIUM",
            data.status || "PENDING",
            data.progress_percentage ?? 0
        ]
    );
    return result.insertId;
};

const replaceAssignments = async (projectId, userIds = [], conn = pool) => {
    await conn.query(`DELETE FROM project_assignments WHERE project_id = ?`, [projectId]);
    for (const userId of userIds) {
        const numericId = Number(userId);
        if (Number.isInteger(numericId) && numericId > 0) {
            await conn.query(
                `INSERT IGNORE INTO project_assignments (project_id, user_id) VALUES (?, ?)`,
                [projectId, numericId]
            );
        }
    }
};

const updateProject = async (projectId, fields, conn = pool) => {
    await conn.query(
        `UPDATE projects
         SET client_id = ?, title = ?, description = ?, requirements = ?,
             start_date = ?, expected_completion_date = ?, budget = ?,
             priority = ?, status = ?, progress_percentage = ?
         WHERE id = ?`,
        [
            fields.client_id,
            fields.title,
            fields.description ?? null,
            fields.requirements ?? null,
            fields.start_date || null,
            fields.expected_completion_date || null,
            fields.budget ?? 0,
            fields.priority,
            fields.status,
            fields.progress_percentage,
            projectId
        ]
    );
};

const updateProjectStatus = async (projectId, status, progressPercentage = null, conn = pool) => {
    if (progressPercentage !== null && progressPercentage !== undefined) {
        await conn.query(
            `UPDATE projects SET status = ?, progress_percentage = ? WHERE id = ?`,
            [status, progressPercentage, projectId]
        );
    } else {
        await conn.query(`UPDATE projects SET status = ? WHERE id = ?`, [status, projectId]);
    }
};

const updateProjectProgress = async (projectId, progressPercentage, conn = pool) => {
    await conn.query(`UPDATE projects SET progress_percentage = ? WHERE id = ?`, [progressPercentage, projectId]);
};

const deleteProject = async (projectId, conn = pool) => {
    const [result] = await conn.query(`DELETE FROM projects WHERE id = ?`, [projectId]);
    return result.affectedRows > 0;
};

const createMilestone = async ({ projectId, title, description, dueDate, status }, conn = pool) => {
    const completedAt = status === "COMPLETED" ? new Date() : null;
    const [result] = await conn.query(
        `INSERT INTO project_milestones (project_id, title, description, due_date, status, completed_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [projectId, title, description || null, dueDate || null, status || "PENDING", completedAt]
    );
    return result.insertId;
};

const updateMilestone = async (milestoneId, { title, description, dueDate, status }, conn = pool) => {
    const completedAt = status === "COMPLETED" ? new Date() : null;
    await conn.query(
        `UPDATE project_milestones
         SET title = ?, description = ?, due_date = ?, status = ?, completed_at = ?
         WHERE id = ?`,
        [title, description ?? null, dueDate || null, status, completedAt, milestoneId]
    );
};

const deleteMilestone = async (milestoneId, conn = pool) => {
    const [result] = await conn.query(`DELETE FROM project_milestones WHERE id = ?`, [milestoneId]);
    return result.affectedRows > 0;
};

module.exports = {
    listProjects,
    findProjectById,
    findAssignmentsByProjectId,
    findMilestonesByProjectId,
    findMilestoneById,
    findProjectUpdates,
    createProject,
    replaceAssignments,
    updateProject,
    updateProjectStatus,
    updateProjectProgress,
    deleteProject,
    createMilestone,
    updateMilestone,
    deleteMilestone
};
