const { pool } = require("../config/db");
const { sendSuccess } = require("../utils/responseHandler");

const STATUS_COLORS = {
    ONGOING: "#3b82f6",
    COMPLETED: "#22c55e",
    PENDING: "#f59e0b",
    ON_HOLD: "#8b5cf6",
    CANCELLED: "#ef4444"
};

const STATUS_LABELS = {
    ONGOING: "Ongoing",
    COMPLETED: "Completed",
    PENDING: "Pending",
    ON_HOLD: "On Hold",
    CANCELLED: "Cancelled"
};

const APT_STATUS_COLORS = {
    PENDING: "#f59e0b",
    APPROVED: "#22c55e",
    RESCHEDULED: "#8b5cf6",
    COMPLETED: "#22d3ee",
    REJECTED: "#ef4444",
    CANCELLED: "#64748b"
};

const isIsoDate = (val) => /^\d{4}-\d{2}-\d{2}$/.test(String(val || ""));

const getAdminDashboard = async (req, res, next) => {
    try {
        const fromDate = isIsoDate(req.query.from) ? req.query.from : null;
        const toDate = isIsoDate(req.query.to) ? req.query.to : null;

        const projectDateFilters = [];
        const projectDateParams = [];
        if (fromDate) {
            projectDateFilters.push("DATE(created_at) >= ?");
            projectDateParams.push(fromDate);
        }
        if (toDate) {
            projectDateFilters.push("DATE(created_at) <= ?");
            projectDateParams.push(toDate);
        }
        const projectWhere = projectDateFilters.length ? `WHERE ${projectDateFilters.join(" AND ")}` : "";

        const clientDateFilters = ["role = 'CLIENT'"];
        const clientDateParams = [];
        if (fromDate) {
            clientDateFilters.push("DATE(created_at) >= ?");
            clientDateParams.push(fromDate);
        }
        if (toDate) {
            clientDateFilters.push("DATE(created_at) <= ?");
            clientDateParams.push(toDate);
        }
        const clientWhere = `WHERE ${clientDateFilters.join(" AND ")}`;

        const aptDateFilters = [];
        const aptDateParams = [];
        if (fromDate) {
            aptDateFilters.push("appointment_date >= ?");
            aptDateParams.push(fromDate);
        }
        if (toDate) {
            aptDateFilters.push("appointment_date <= ?");
            aptDateParams.push(toDate);
        }
        const aptWhere = aptDateFilters.length ? `WHERE ${aptDateFilters.join(" AND ")}` : "";

        const [[clientStats]] = await pool.query(`
            SELECT
                COUNT(*) AS totalClients,
                SUM(CASE WHEN u.account_status IN ('APPROVED', 'ACTIVE') THEN 1 ELSE 0 END) AS activeClients,
                SUM(CASE WHEN u.account_status = 'PENDING' THEN 1 ELSE 0 END) AS pendingClients
            FROM clients c
            INNER JOIN users u ON u.id = c.user_id
        `);

        const [[projectStats]] = await pool.query(`
            SELECT
                COUNT(*) AS totalProjects,
                SUM(CASE WHEN status = 'PENDING' THEN 1 ELSE 0 END) AS pendingProjects,
                SUM(CASE WHEN status = 'ONGOING' THEN 1 ELSE 0 END) AS ongoingProjects,
                SUM(CASE WHEN status = 'COMPLETED' THEN 1 ELSE 0 END) AS completedProjects
            FROM projects
        `);

        const [[aptStats]] = await pool.query(
            `SELECT
                COUNT(*) AS totalAppointments,
                SUM(CASE WHEN status = 'PENDING' THEN 1 ELSE 0 END) AS pendingAppointments,
                SUM(CASE WHEN status = 'APPROVED' THEN 1 ELSE 0 END) AS approvedAppointments,
                SUM(CASE WHEN status = 'COMPLETED' THEN 1 ELSE 0 END) AS completedAppointments,
                SUM(CASE WHEN status = 'REJECTED' THEN 1 ELSE 0 END) AS rejectedAppointments,
                SUM(CASE WHEN status = 'RESCHEDULED' THEN 1 ELSE 0 END) AS rescheduledAppointments,
                SUM(CASE WHEN status IN ('APPROVED', 'RESCHEDULED') AND appointment_date >= CURRENT_DATE THEN 1 ELSE 0 END) AS upcomingMeetings
             FROM appointments
             ${aptWhere}`,
            aptDateParams
        );

        const [statusRows] = await pool.query(
            `SELECT status, COUNT(*) AS count
             FROM projects
             ${projectWhere}
             GROUP BY status`,
            projectDateParams
        );

        const [aptStatusRows] = await pool.query(
            `SELECT status, COUNT(*) AS count
             FROM appointments
             ${aptWhere}
             GROUP BY status`,
            aptDateParams
        );

        const monthlyProjWhere =
            projectDateFilters.length > 0
                ? `WHERE ${projectDateFilters.join(" AND ")}`
                : "WHERE created_at >= DATE_SUB(CURRENT_DATE, INTERVAL 6 MONTH)";

        const [monthlyProjectRows] = await pool.query(
            `SELECT
                DATE_FORMAT(created_at, '%Y-%m') AS ym,
                DATE_FORMAT(created_at, '%b %Y') AS month,
                COUNT(*) AS projects,
                SUM(CASE WHEN status = 'COMPLETED' THEN 1 ELSE 0 END) AS completed
             FROM projects
             ${monthlyProjWhere}
             GROUP BY ym, month
             ORDER BY ym ASC`,
            projectDateParams
        );

        const monthlyCliWhere =
            fromDate || toDate
                ? clientWhere
                : "WHERE role = 'CLIENT' AND created_at >= DATE_SUB(CURRENT_DATE, INTERVAL 6 MONTH)";

        const [monthlyClientRows] = await pool.query(
            `SELECT
                DATE_FORMAT(created_at, '%Y-%m') AS ym,
                DATE_FORMAT(created_at, '%b %Y') AS month,
                COUNT(*) AS clients
             FROM users
             ${monthlyCliWhere}
             GROUP BY ym, month
             ORDER BY ym ASC`,
            clientDateParams
        );

        const clientMonthMap = new Map(monthlyClientRows.map((r) => [r.ym, Number(r.clients)]));
        const monthlyMap = new Map();
        for (const r of monthlyProjectRows) {
            monthlyMap.set(r.ym, {
                month: r.month,
                projects: Number(r.projects),
                completed: Number(r.completed),
                clients: clientMonthMap.get(r.ym) || 0
            });
        }
        for (const r of monthlyClientRows) {
            if (!monthlyMap.has(r.ym)) {
                monthlyMap.set(r.ym, {
                    month: r.month,
                    projects: 0,
                    completed: 0,
                    clients: Number(r.clients)
                });
            }
        }
        const monthlySeries = Array.from(monthlyMap.entries())
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([, v]) => v);

        const [recentClients] = await pool.query(`
            SELECT c.id AS client_id, u.full_name, u.email, c.company_name, u.account_status, u.created_at AS registration_date
            FROM clients c
            INNER JOIN users u ON u.id = c.user_id
            ORDER BY u.created_at DESC
            LIMIT 5
        `);

        const [pendingApprovals] = await pool.query(`
            SELECT c.id AS client_id, u.full_name, u.email, c.company_name, u.account_status, u.created_at AS registration_date
            FROM clients c
            INNER JOIN users u ON u.id = c.user_id
            WHERE u.account_status = 'PENDING'
            ORDER BY u.created_at DESC
            LIMIT 10
        `);

        const [recentProjects] = await pool.query(`
            SELECT p.id, p.project_code, p.title, p.status, p.priority, p.progress_percentage, p.created_at,
                   c.company_name, u.full_name AS client_name
            FROM projects p
            INNER JOIN clients c ON c.id = p.client_id
            INNER JOIN users u ON u.id = c.user_id
            ORDER BY p.created_at DESC
            LIMIT 5
        `);

        const [upcomingAppointments] = await pool.query(`
            SELECT a.id, a.booking_reference, a.appointment_date, a.start_time, a.meeting_type, a.status,
                   c.company_name, u.full_name AS client_name, p.title AS project_title
            FROM appointments a
            INNER JOIN clients c ON c.id = a.client_id
            INNER JOIN users u ON u.id = c.user_id
            LEFT JOIN projects p ON p.id = a.project_id
            WHERE a.status IN ('PENDING', 'APPROVED', 'RESCHEDULED')
            ORDER BY a.appointment_date ASC, a.start_time ASC
            LIMIT 5
        `);

        const [activityLogs] = await pool.query(`
            SELECT al.id, al.action, al.description, al.created_at, COALESCE(u.full_name, 'System') AS actor
            FROM activity_logs al
            LEFT JOIN users u ON u.id = al.user_id
            ORDER BY al.created_at DESC
            LIMIT 8
        `);

        const [[notifRow]] = await pool.query(
            `SELECT COUNT(*) AS unreadNotifications FROM notifications WHERE user_id = ? AND is_read = FALSE`,
            [req.user.id]
        );

        return sendSuccess(
            res,
            {
                stats: {
                    totalClients: Number(clientStats.totalClients || 0),
                    activeClients: Number(clientStats.activeClients || 0),
                    pendingClients: Number(clientStats.pendingClients || 0),
                    totalProjects: Number(projectStats.totalProjects || 0),
                    pendingProjects: Number(projectStats.pendingProjects || 0),
                    ongoingProjects: Number(projectStats.ongoingProjects || 0),
                    completedProjects: Number(projectStats.completedProjects || 0),
                    totalAppointments: Number(aptStats.totalAppointments || 0),
                    pendingAppointments: Number(aptStats.pendingAppointments || 0),
                    approvedAppointments: Number(aptStats.approvedAppointments || 0),
                    completedAppointments: Number(aptStats.completedAppointments || 0),
                    rejectedAppointments: Number(aptStats.rejectedAppointments || 0),
                    rescheduledAppointments: Number(aptStats.rescheduledAppointments || 0),
                    upcomingMeetings: Number(aptStats.upcomingMeetings || 0)
                },
                statusDistribution: statusRows.map((r) => ({
                    name: STATUS_LABELS[r.status] || r.status,
                    value: Number(r.count),
                    color: STATUS_COLORS[r.status] || "#8b5cf6"
                })),
                appointmentDistribution: aptStatusRows.map((r) => ({
                    name: r.status.replaceAll("_", " "),
                    value: Number(r.count),
                    color: APT_STATUS_COLORS[r.status] || "#8b5cf6"
                })),
                monthlySeries,
                recentClients,
                pendingApprovals,
                recentProjects,
                upcomingAppointments,
                activityLogs,
                unreadNotifications: Number(notifRow.unreadNotifications || 0)
            },
            "Admin dashboard analytics retrieved."
        );
    } catch (error) {
        return next(error);
    }
};

const getClientDashboard = async (req, res, next) => {
    try {
        const clientId = req.user.client_id;

        const [[projectStats]] = await pool.query(
            `SELECT
                COUNT(*) AS totalProjects,
                SUM(CASE WHEN status = 'PENDING' THEN 1 ELSE 0 END) AS pendingProjects,
                SUM(CASE WHEN status = 'ONGOING' THEN 1 ELSE 0 END) AS ongoingProjects,
                SUM(CASE WHEN status = 'COMPLETED' THEN 1 ELSE 0 END) AS completedProjects
             FROM projects
             WHERE client_id = ?`,
            [clientId]
        );

        const [[aptStats]] = await pool.query(
            `SELECT COUNT(*) AS upcomingMeetings
             FROM appointments
             WHERE client_id = ? AND status IN ('PENDING', 'APPROVED', 'RESCHEDULED')`,
            [clientId]
        );

        const [[notifCount]] = await pool.query(
            `SELECT COUNT(*) AS unreadNotifications
             FROM notifications
             WHERE user_id = ? AND is_read = FALSE`,
            [req.user.id]
        );

        const [projects] = await pool.query(
            `SELECT id, project_code, title, description, status, priority, progress_percentage,
                    start_date, expected_completion_date, created_at
             FROM projects
             WHERE client_id = ?
             ORDER BY created_at DESC
             LIMIT 6`,
            [clientId]
        );

        const [appointments] = await pool.query(
            `SELECT a.id, a.booking_reference, a.appointment_date, a.start_time, a.end_time,
                    a.meeting_type, a.status, p.title AS project_title
             FROM appointments a
             LEFT JOIN projects p ON p.id = a.project_id
             WHERE a.client_id = ?
             ORDER BY a.appointment_date DESC, a.start_time DESC
             LIMIT 6`,
            [clientId]
        );

        const [notifications] = await pool.query(
            `SELECT id, title, message, notification_type, is_read, created_at
             FROM notifications
             WHERE user_id = ?
             ORDER BY created_at DESC
             LIMIT 5`,
            [req.user.id]
        );

        return sendSuccess(
            res,
            {
                stats: {
                    totalProjects: Number(projectStats.totalProjects || 0),
                    pendingProjects: Number(projectStats.pendingProjects || 0),
                    ongoingProjects: Number(projectStats.ongoingProjects || 0),
                    completedProjects: Number(projectStats.completedProjects || 0),
                    upcomingMeetings: Number(aptStats.upcomingMeetings || 0),
                    unreadNotifications: Number(notifCount.unreadNotifications || 0)
                },
                projects,
                appointments,
                notifications: notifications.map((n) => ({ ...n, is_read: Boolean(n.is_read) }))
            },
            "Client dashboard analytics retrieved."
        );
    } catch (error) {
        return next(error);
    }
};

module.exports = { getAdminDashboard, getClientDashboard };
