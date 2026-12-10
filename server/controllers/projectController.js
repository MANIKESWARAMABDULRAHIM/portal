const projectService = require("../services/projectService");
const { AppError, sendSuccess, sendCreated, sendPaginated } = require("../utils/responseHandler");

const parseId = (raw, label = "ID") => {
    const id = Number(raw);
    if (!Number.isInteger(id) || id <= 0) {
        throw new AppError(`Invalid ${label}.`, 400);
    }
    return id;
};

const listProjects = async (req, res, next) => {
    try {
        const result = await projectService.listProjects(req.user, req.query);
        return sendPaginated(res, result.items, result.pagination, "Projects retrieved successfully.");
    } catch (error) {
        return next(error);
    }
};

const getProjectById = async (req, res, next) => {
    try {
        const projectId = parseId(req.params.id, "project ID");
        const project = await projectService.getProjectDetails(projectId, req.user);
        return sendSuccess(res, project, "Project details retrieved.");
    } catch (error) {
        return next(error);
    }
};

const createProject = async (req, res, next) => {
    try {
        const created = await projectService.createProject(req.user.id, req.body);
        return sendCreated(res, created, "Project created successfully.");
    } catch (error) {
        return next(error);
    }
};

const updateProject = async (req, res, next) => {
    try {
        const projectId = parseId(req.params.id, "project ID");
        const updated = await projectService.updateProject(req.user.id, projectId, req.body);
        return sendSuccess(res, updated, "Project updated successfully.");
    } catch (error) {
        return next(error);
    }
};

const updateProjectStatus = async (req, res, next) => {
    try {
        const projectId = parseId(req.params.id, "project ID");
        const updated = await projectService.updateProjectStatus(req.user.id, projectId, req.body.status);
        return sendSuccess(res, updated, "Project status updated.");
    } catch (error) {
        return next(error);
    }
};

const updateProjectProgress = async (req, res, next) => {
    try {
        const projectId = parseId(req.params.id, "project ID");
        const updated = await projectService.updateProjectProgress(
            req.user.id,
            projectId,
            req.body.progress_percentage
        );
        return sendSuccess(res, updated, "Project progress updated.");
    } catch (error) {
        return next(error);
    }
};

const deleteProject = async (req, res, next) => {
    try {
        const projectId = parseId(req.params.id, "project ID");
        await projectService.deleteProject(req.user.id, projectId);
        return sendSuccess(res, { id: projectId }, "Project deleted successfully.");
    } catch (error) {
        return next(error);
    }
};

const listMilestones = async (req, res, next) => {
    try {
        const projectId = parseId(req.params.id, "project ID");
        const items = await projectService.listMilestones(projectId, req.user);
        return sendSuccess(res, items, "Milestones retrieved.");
    } catch (error) {
        return next(error);
    }
};

const addMilestone = async (req, res, next) => {
    try {
        const projectId = parseId(req.params.id, "project ID");
        const created = await projectService.addMilestone(req.user.id, projectId, req.body);
        return sendCreated(res, created, "Milestone created successfully.");
    } catch (error) {
        return next(error);
    }
};

const updateMilestone = async (req, res, next) => {
    try {
        const milestoneId = parseId(req.params.id, "milestone ID");
        const updated = await projectService.updateMilestone(req.user.id, milestoneId, req.body);
        return sendSuccess(res, updated, "Milestone updated successfully.");
    } catch (error) {
        return next(error);
    }
};

const deleteMilestone = async (req, res, next) => {
    try {
        const milestoneId = parseId(req.params.id, "milestone ID");
        await projectService.deleteMilestone(req.user.id, milestoneId);
        return sendSuccess(res, { id: milestoneId }, "Milestone deleted successfully.");
    } catch (error) {
        return next(error);
    }
};

module.exports = {
    listProjects,
    getProjectById,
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
