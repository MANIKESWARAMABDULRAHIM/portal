const crypto = require("crypto");
const path = require("path");
const bcrypt = require("bcrypt");
require("dotenv").config({ path: path.resolve(__dirname, "..", ".env") });
const { pool, withTransaction } = require("../config/db");

/**
 * Development-only database seed script.
 * Never embeds default production passwords in source code:
 * reads SEED_ADMIN_PASSWORD / SEED_CLIENT_PASSWORD from env or generates
 * ephemeral random passwords for local development and prints them once.
 */
async function seedDatabase() {
    if (process.env.NODE_ENV === "production") {
        throw new Error("Development seed script must not run in production.");
    }

    const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@bit-break.io";
    const adminPassword =
        process.env.SEED_ADMIN_PASSWORD || crypto.randomBytes(10).toString("base64url");
    const clientPassword =
        process.env.SEED_CLIENT_PASSWORD || crypto.randomBytes(10).toString("base64url");

    const adminHash = await bcrypt.hash(adminPassword, 12);
    const clientHash = await bcrypt.hash(clientPassword, 12);

    await withTransaction(async (conn) => {
        const [existingUsers] = await conn.query("SELECT COUNT(*) AS total FROM users");
        if (existingUsers[0].total > 0) {
            console.log("Database already contains users. Skipping seed insertion.");
            return;
        }

        // 1. Seed Admin
        const [adminRes] = await conn.query(
            `INSERT INTO users (full_name, email, phone, password_hash, role, account_status)
             VALUES (?, ?, ?, ?, 'ADMIN', 'ACTIVE')`,
            ["Alex Mercer", adminEmail, "+1-555-0100", adminHash]
        );
        const adminUserId = adminRes.insertId;

        // 2. Seed Clients (2 approved/active, 1 pending approval)
        const clientsData = [
            {
                full_name: "Elena Vance",
                email: "elena@novatech.io",
                phone: "+1-555-0142",
                status: "APPROVED",
                company_name: "NovaTech Systems",
                requirements: "Enterprise AI analytics dashboard and cloud orchestration pipeline."
            },
            {
                full_name: "Marcus Thorne",
                email: "marcus@quantumlogistics.co",
                phone: "+1-555-0188",
                status: "APPROVED",
                company_name: "Quantum Logistics",
                requirements: "Real-time fleet telemetry portal and predictive routing API."
            },
            {
                full_name: "Sophia Lin",
                email: "sophia@aetherlabs.ai",
                phone: "+1-555-0199",
                status: "PENDING",
                company_name: "Aether Labs",
                requirements: "Next-gen neural interface client web portal."
            }
        ];

        const seededClients = [];
        for (const c of clientsData) {
            const [uRes] = await conn.query(
                `INSERT INTO users (full_name, email, phone, password_hash, role, account_status)
                 VALUES (?, ?, ?, ?, 'CLIENT', ?)`,
                [c.full_name, c.email, c.phone, clientHash, c.status]
            );
            const [cRes] = await conn.query(
                `INSERT INTO clients (user_id, company_name, requirements)
                 VALUES (?, ?, ?)`,
                [uRes.insertId, c.company_name, c.requirements]
            );
            seededClients.push({ userId: uRes.insertId, clientId: cRes.insertId, ...c });
        }

        // 3. Seed Projects
        const projectsData = [
            {
                project_code: "BB-PRJ-1001",
                client_id: seededClients[0].clientId,
                title: "NovaCore AI Analytics Suite",
                description: "Unified executive telemetry and predictive ML pipeline.",
                requirements: "Role-based analytics, real-time streaming KPIs, automated exports.",
                start_date: "2026-10-15",
                expected_completion_date: "2027-01-30",
                budget: 48500.0,
                priority: "HIGH",
                status: "ONGOING",
                progress_percentage: 68
            },
            {
                project_code: "BB-PRJ-1002",
                client_id: seededClients[0].clientId,
                title: "Zero-Trust Identity Gateway",
                description: "SSO and hardware token federation across internal apps.",
                requirements: "OAuth2/OIDC gateway, audit trail, anomaly alerts.",
                start_date: "2026-08-01",
                expected_completion_date: "2026-11-20",
                budget: 32000.0,
                priority: "MEDIUM",
                status: "COMPLETED",
                progress_percentage: 100
            },
            {
                project_code: "BB-PRJ-1003",
                client_id: seededClients[1].clientId,
                title: "Quantum Fleet Command Portal",
                description: "Live logistics tracking and automated dispatch engine.",
                requirements: "GPS geofencing, carrier SLA scoring, dispatch console.",
                start_date: "2026-11-10",
                expected_completion_date: "2027-02-28",
                budget: 64000.0,
                priority: "URGENT",
                status: "ONGOING",
                progress_percentage: 42
            },
            {
                project_code: "BB-PRJ-1004",
                client_id: seededClients[1].clientId,
                title: "Automated Warehouse API Mesh",
                description: "Microservice integration layer for robotics telemetry.",
                requirements: "High-throughput REST + queue bridge with retry guarantees.",
                start_date: "2026-12-20",
                expected_completion_date: "2027-03-15",
                budget: 27500.0,
                priority: "LOW",
                status: "PENDING",
                progress_percentage: 10
            }
        ];

        const projectIds = [];
        for (const p of projectsData) {
            const [pRes] = await conn.query(
                `INSERT INTO projects
                 (project_code, client_id, title, description, requirements, start_date, expected_completion_date, budget, priority, status, progress_percentage)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    p.project_code,
                    p.client_id,
                    p.title,
                    p.description,
                    p.requirements,
                    p.start_date,
                    p.expected_completion_date,
                    p.budget,
                    p.priority,
                    p.status,
                    p.progress_percentage
                ]
            );
            projectIds.push(pRes.insertId);
            await conn.query(
                `INSERT INTO project_assignments (project_id, user_id) VALUES (?, ?)`,
                [pRes.insertId, adminUserId]
            );
        }

        // 4. Seed Project Milestones
        await conn.query(
            `INSERT INTO project_milestones (project_id, title, description, due_date, status, completed_at)
             VALUES
             (?, 'Architecture & Data Blueprint', 'Finalize relational schema and API contracts.', '2026-11-01', 'COMPLETED', '2026-10-30 16:00:00'),
             (?, 'Core Inference & API Layer', 'Build model orchestration and JWT security middleware.', '2026-12-15', 'COMPLETED', '2026-12-05 14:30:00'),
             (?, 'Interactive Analytics UI', 'Deliver holographic charts and executive widgets.', '2027-01-15', 'IN_PROGRESS', NULL),
             (?, 'Security Audit & Production Cutover', 'Load test, pen-test, and production deployment.', '2027-01-28', 'PENDING', NULL),
             (?, 'Telemetry Ingestion Pipeline', 'Connect live vehicle MQTT/REST stream.', '2026-12-01', 'COMPLETED', '2026-11-29 11:00:00'),
             (?, 'Dispatch Operator Console', 'Build live map and SLA alert workflows.', '2027-01-20', 'IN_PROGRESS', NULL)`,
            [projectIds[0], projectIds[0], projectIds[0], projectIds[0], projectIds[2], projectIds[2]]
        );

        // 5. Seed Appointments (1 approved, 1 pending)
        const futureDate1 = "2027-01-12";
        const futureDate2 = "2027-01-15";
        await conn.query(
            `INSERT INTO appointments
             (booking_reference, client_id, project_id, appointment_date, start_time, end_time, meeting_type, message, status, admin_notes, confirmed_slot_key)
             VALUES
             (?, ?, ?, ?, '10:00:00', '11:00:00', 'ONLINE', 'Sprint 3 architecture review and KPI sign-off.', 'APPROVED', 'Confirmed with lead architect.', ?),
             (?, ?, ?, ?, '14:00:00', '15:00:00', 'IN_PERSON', 'Discuss robotics API rate limits and onboarding.', 'PENDING', NULL, NULL)`,
            [
                "BB-APT-2001",
                seededClients[0].clientId,
                projectIds[0],
                futureDate1,
                `${futureDate1}_10:00:00`,
                "BB-APT-2002",
                seededClients[1].clientId,
                projectIds[2],
                futureDate2
            ]
        );

        // 6. Seed Notifications
        await conn.query(
            `INSERT INTO notifications (user_id, title, message, notification_type, is_read, related_entity_type, related_entity_id)
             VALUES
             (?, 'New Client Registration', 'Sophia Lin (Aether Labs) is awaiting account approval.', 'CLIENT_REGISTERED', FALSE, 'client', ?),
             (?, 'New Appointment Request', 'Quantum Logistics requested an appointment for 2027-01-15 at 14:00.', 'APPOINTMENT_REQUESTED', FALSE, 'appointment', 2),
             (?, 'Project Progress Updated', 'NovaCore AI Analytics Suite reached 68% completion.', 'PROJECT_PROGRESS_UPDATED', FALSE, 'project', ?)`,
            [adminUserId, seededClients[2].clientId, adminUserId, seededClients[0].userId, projectIds[0]]
        );

        // 7. Seed Activity Logs
        await conn.query(
            `INSERT INTO activity_logs (user_id, action, entity_type, entity_id, description)
             VALUES
             (?, 'SEED_INITIALIZED', 'system', NULL, 'Development workspace initialized with sample clients, projects, milestones, and appointments.'),
             (?, 'PROJECT_CREATED', 'project', ?, 'Created project NovaCore AI Analytics Suite (BB-PRJ-1001).')`,
            [adminUserId, adminUserId, projectIds[0]]
        );

        console.log("Development seed completed successfully.");
        console.log("--- Ephemeral Dev Credentials (for local testing only) ---");
        console.log(`Admin  : ${adminEmail} | Password: ${adminPassword}`);
        console.log(`Client1: elena@novatech.io (APPROVED) | Password: ${clientPassword}`);
        console.log(`Client2: marcus@quantumlogistics.co (APPROVED) | Password: ${clientPassword}`);
        console.log(`Client3: sophia@aetherlabs.ai (PENDING) | Password: ${clientPassword}`);
    });
}

if (require.main === module) {
    seedDatabase()
        .then(() => pool.end())
        .catch(async (err) => {
            console.error("Seed failed:", err.message);
            await pool.end();
            process.exit(1);
        });
}

module.exports = { seedDatabase };
