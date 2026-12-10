const { withTransaction } = require("../config/db");
const projectModel = require("../models/projectModel");
const clientModel = require("../models/clientModel");
const notificationModel = require("../models/notificationModel");
const notificationService = require("./notificationService");
const { generateReference } = require("../utils/generateReference");
const { AppError } = require("../utils/responseHandler");

const assertProjectAccess = (project, user) => {
    if (!project) {
        throw new AppError("Project not found.", 404);
    }
    if (user.role === "CLIENT" && project.client_id !== user.client_id) {
        throw new AppError("Access denied. You may only access your own organization's projects.", 403);
    }
};

const hydrateProject = async (project, conn) => {
    const [assignments, milestones, updates] = await Promise.all([
        projectModel.findAssignmentsByProjectId(project.id, conn),
        projectModel.findMilestonesByProjectId(project.id, conn),
        projectModel.findProjectUpdates(project.id, conn)
    ]);

    return {
        ...project,
        assigned_team: assignments.map((a) => a.full_name),
        assignments,
        milestones,
        updates
    };
};

const listProjects = async (user, query) => {
    const scopedClientId = user.role === "CLIENT" ? user.client_id : query.clientId || null;
    const result = await projectModel.listProjects({
        search: query.search || "",
        status: query.status || "",
        priority: query.priority || "",
        clientId: scopedClientId,
        page: query.page,
        limit: query.limit
    });

    const hydratedItems = await Promise.all(result.items.map((p) => hydrateProject(p)));
    return { items: hydratedItems, pagination: result.pagination };
};

const getProjectDetails = async (projectId, user) => {
    const project = await projectModel.findProjectById(projectId);
    assertProjectAccess(project, user);
    return hydrateProject(project);
};

const createProject = async (adminUserId, payload) => {
    return withTransaction(async (conn) => {
        const client = await clientModel.findClientById(payload.client_id, conn);
        if (!client) {
            throw new AppError("Assigned client does not exist.", 404);
        }

        const projectCode = generateReference("BB-PRJ");
        const progress = payload.status === "COMPLETED" ? 100 : Number(payload.progress_percentage) || 0;

        const projectId = await projectModel.createProject(
            {
                project_code: projectCode,
                client_id: client.client_id,
                title: payload.title.trim(),
                description: payload.description ? payload.description.trim() : null,
                requirements: payload.requirements ? payload.requirements.trim() : null,
                start_date: payload.start_date || null,
                expected_completion_date: payload.expected_completion_date || null,
                budget: payload.budget !== undefined ? Number(payload.budget) : 0,
                priority: (payload.priority || "MEDIUM").toUpperCase(),
                status: (payload.status || "PENDING").toUpperCase(),
                progress_percentage: progress
            },
            conn
        );

        const assignedUserIds = Array.isArray(payload.assigned_user_ids) && payload.assigned_user_ids.length > 0
            ? payload.assigned_user_ids
            : [adminUserId];
        await projectModel.replaceAssignments(projectId, assignedUserIds, conn);

        await notificationService.notifyUser(
            client.user_id,
            {
                title: "New Project Created",
                message: `Project "${payload.title.trim()}" (${projectCode}) has been initialized for ${client.company_name}.`,
                notificationType: "PROJECT_CREATED",
                relatedEntityType: "project",
                relatedEntityId: projectId
            },
            conn
        );

        await notificationModel.logActivity(
            {
                userId: adminUserId,
                action: "PROJECT_CREATED",
                entityType: "project",
                entityId: projectId,
                description: `Created project ${payload.title.trim()} (${projectCode}).`
            },
            conn
        );

        const created = await projectModel.findProjectById(projectId, conn);
        return hydrateProject(created, conn);
    });
};

const updateProject = async (adminUserId, projectId, payload) => {
    return withTransaction(async (conn) => {
        const existing = await projectModel.findProjectById(projectId, conn);
        if (!existing) {
            throw new AppError("Project not found.", 404);
        }

        let targetClientId = existing.client_id;
        let targetClientUserId = existing.client_user_id;
        if (payload.client_id && Number(payload.client_id) !== existing.client_id) {
            const client = await clientModel.findClientById(payload.client_id, conn);
            if (!client) throw new AppError("Target client not found.", 404);
            targetClientId = client.client_id;
            targetClientUserId = client.user_id;
        }

        const nextStatus = (payload.status || existing.status).toUpperCase();
        const nextPriority = (payload.priority || existing.priority).toUpperCase();
        const nextProgress =
            payload.progress_percentage !== undefined
                ? Number(payload.progress_percentage)
                : nextStatus === "COMPLETED"
                  ? 100
                  : existing.progress_percentage;

        await projectModel.updateProject(
            projectId,
            {
                client_id: targetClientId,
                title: (payload.title !== undefined ? payload.title : existing.title).trim(),
                description: payload.description !== undefined ? payload.description : existing.description,
                requirements: payload.requirements !== undefined ? payload.requirements : existing.requirements,
                start_date: payload.start_date !== undefined ? payload.start_date : existing.start_date,
                expected_completion_date:
                    payload.expected_completion_date !== undefined
                        ? payload.expected_completion_date
                        : existing.expected_completion_date,
                budget: payload.budget !== undefined ? Number(payload.budget) : existing.budget,
                priority: nextPriority,
                status: nextStatus,
                progress_percentage: nextProgress
            },
            conn
        );

        if (Array.isArray(payload.assigned_user_ids)) {
            await projectModel.replaceAssignments(projectId, payload.assigned_user_ids, conn);
        }

        if (nextStatus !== existing.status || nextProgress !== existing.progress_percentage) {
            await notificationService.notifyUser(
                targetClientUserId,
                {
                    title: nextStatus === "COMPLETED" ? "Project Completed" : "Project Updated",
                    message: `"${payload.title || existing.title}" is now ${nextStatus} (${nextProgress}% progress).`,
                    notificationType: nextStatus === "COMPLETED" ? "PROJECT_COMPLETED" : "PROJECT_STATUS_CHANGED",
                    relatedEntityType: "project",
                    relatedEntityId: projectId
                },
                conn
            );
        }

        await notificationModel.logActivity(
            {
                userId: adminUserId,
                action: "PROJECT_UPDATED",
                entityType: "project",
                entityId: projectId,
                description: `Updated project ${existing.project_code}: status ${nextStatus}, progress ${nextProgress}%.`
            },
            conn
        );

        const updated = await projectModel.findProjectById(projectId, conn);
        return hydrateProject(updated, conn);
    });
};

const updateProjectStatus = async (adminUserId, projectId, status) => {
    const normalized = String(status).toUpperCase();
    return withTransaction(async (conn) => {
        const existing = await projectModel.findProjectById(projectId, conn);
        if (!existing) throw new AppError("Project not found.", 404);

        const nextProgress = normalized === "COMPLETED" ? 100 : null;
        await projectModel.updateProjectStatus(projectId, normalized, nextProgress, conn);

        await notificationService.notifyUser(
            existing.client_user_id,
            {
                title: normalized === "COMPLETED" ? "Project Completed" : "Project Status Changed",
                message: `Project "${existing.title}" (${existing.project_code}) status changed to ${normalized}.`,
                notificationType: normalized === "COMPLETED" ? "PROJECT_COMPLETED" : "PROJECT_STATUS_CHANGED",
                relatedEntityType: "project",
                relatedEntityId: projectId
            },
            conn
        );

        await notificationModel.logActivity(
            {
                userId: adminUserId,
                action: "PROJECT_STATUS_CHANGED",
                entityType: "project",
                entityId: projectId,
                description: `Changed ${existing.project_code} status from ${existing.status} to ${normalized}.`
            },
            conn
        );

        const updated = await projectModel.findProjectById(projectId, conn);
        return hydrateProject(updated, conn);
    });
};

const updateProjectProgress = async (adminUserId, projectId, progressPercentage) => {
    const pct = Number(progressPercentage);
    return withTransaction(async (conn) => {
        const existing = await projectModel.findProjectById(projectId, conn);
        if (!existing) throw new AppError("Project not found.", 404);

        await projectModel.updateProjectProgress(projectId, pct, conn);

        await notificationService.notifyUser(
            existing.client_user_id,
            {
                title: "Project Progress Updated",
                message: `Project "${existing.title}" (${existing.project_code}) reached ${pct}% completion.`,
                notificationType: "PROJECT_PROGRESS_UPDATED",
                relatedEntityType: "project",
                relatedEntityId: projectId
            },
            conn
        );

        await notificationModel.logActivity(
            {
                userId: adminUserId,
                action: "PROJECT_PROGRESS_UPDATED",
                entityType: "project",
                entityId: projectId,
                description: `Updated ${existing.project_code} progress to ${pct}%.`
            },
            conn
        );

        const updated = await projectModel.findProjectById(projectId, conn);
        return hydrateProject(updated, conn);
    });
};

const deleteProject = async (adminUserId, projectId) => {
    return withTransaction(async (conn) => {
        const existing = await projectModel.findProjectById(projectId, conn);
        if (!existing) throw new AppError("Project not found.", 404);

        await projectModel.deleteProject(projectId, conn);
        await notificationModel.logActivity(
            {
                userId: adminUserId,
                action: "PROJECT_DELETED",
                entityType: "project",
                entityId: projectId,
                description: `Deleted project ${existing.title} (${existing.project_code}).`
            },
            conn
        );
    });
};

const listMilestones = async (projectId, user) => {
    const project = await projectModel.findProjectById(projectId);
    assertProjectAccess(project, user);
    return projectModel.findMilestonesByProjectId(projectId);
};

const addMilestone = async (adminUserId, projectId, payload) => {
    return withTransaction(async (conn) => {
        const project = await projectModel.findProjectById(projectId, conn);
        if (!project) throw new AppError("Project not found.", 404);

        const milestoneId = await projectModel.createMilestone(
            {
                projectId,
                title: payload.title.trim(),
                description: payload.description ? payload.description.trim() : null,
                dueDate: payload.due_date || null,
                status: (payload.status || "PENDING").toUpperCase()
            },
            conn
        );

        await notificationModel.logActivity(
            {
                userId: adminUserId,
                action: "MILESTONE_CREATED",
                entityType: "project",
                entityId: projectId,
                description: `Added milestone "${payload.title.trim()}" to ${project.project_code}.`
            },
            conn
        );

        return projectModel.findMilestoneById(milestoneId, conn);
    });
};

const updateMilestone = async (adminUserId, milestoneId, payload) => {
    return withTransaction(async (conn) => {
        const existing = await projectModel.findMilestoneById(milestoneId, conn);
        if (!existing) throw new AppError("Milestone not found.", 404);

        const nextStatus = (payload.status || existing.status).toUpperCase();
        await projectModel.updateMilestone(
            milestoneId,
            {
                title: (payload.title !== undefined ? payload.title : existing.title).trim(),
                description: payload.description !== undefined ? payload.description : existing.description,
                dueDate: payload.due_date !== undefined ? payload.due_date : existing.due_date,
                status: nextStatus
            },
            conn
        );

        await notificationModel.logActivity(
            {
                userId: adminUserId,
                action: "MILESTONE_UPDATED",
                entityType: "project",
                entityId: existing.project_id,
                description: `Updated milestone "${payload.title || existing.title}" to ${nextStatus}.`
            },
            conn
        );

        return projectModel.findMilestoneById(milestoneId, conn);
    });
};

const deleteMilestone = async (adminUserId, milestoneId) => {
    return withTransaction(async (conn) => {
        const existing = await projectModel.findMilestoneById(milestoneId, conn);
        if (!existing) throw new AppError("Milestone not found.", 404);

        await projectModel.deleteMilestone(milestoneId, conn);
        await notificationModel.logActivity(
            {
                userId: adminUserId,
                action: "MILESTONE_DELETED",
                entityType: "project",
                entityId: existing.project_id,
                description: `Deleted milestone "${existing.title}".`
            },
            conn
        );
    });
};

module.exports = {
    listProjects,
    getProjectDetails,
    createProject,
    updateProject,
    updateProjectStatus,
    updateProjectProgress,
    deleteProject,
    listMilestones,
    addMilestone,
    updateMilestone,
    deleteMilestone
};
