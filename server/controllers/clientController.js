const crypto = require("crypto");
const bcrypt = require("bcrypt");
const { withTransaction } = require("../config/db");
const userModel = require("../models/userModel");
const clientModel = require("../models/clientModel");
const notificationModel = require("../models/notificationModel");
const authService = require("../services/authService");
const { AppError, sendSuccess, sendCreated, sendPaginated } = require("../utils/responseHandler");

const listClients = async (req, res, next) => {
    try {
        const { search = "", status = "", sort = "newest", page = 1, limit = 10 } = req.query;
        const result = await clientModel.listClients({ search, status, sort, page, limit });
        return sendPaginated(res, result.items, result.pagination, "Clients retrieved successfully.");
    } catch (error) {
        return next(error);
    }
};

const getMyClientProfile = async (req, res, next) => {
    try {
        const client = await clientModel.findClientByUserId(req.user.id);
        if (!client) {
            return next(new AppError("Client profile not found.", 404));
        }
        return sendSuccess(res, client, "Client profile retrieved.");
    } catch (error) {
        return next(error);
    }
};

const getClientById = async (req, res, next) => {
    try {
        const clientId = Number(req.params.id);
        if (!Number.isInteger(clientId) || clientId <= 0) {
            return next(new AppError("Invalid client ID.", 400));
        }

        if (req.user.role === "CLIENT" && req.user.client_id !== clientId) {
            return next(new AppError("Access denied. You may only view your own client profile.", 403));
        }

        const client = await clientModel.findClientById(clientId);
        if (!client) {
            return next(new AppError("Client not found.", 404));
        }

        const history = await clientModel.findClientHistory(client.client_id, client.user_id);
        return sendSuccess(res, { ...client, ...history }, "Client details retrieved.");
    } catch (error) {
        return next(error);
    }
};

const createClient = async (req, res, next) => {
    try {
        const { full_name, email, phone, company_name, requirements, account_status = "APPROVED", password } = req.body;
        const normalizedEmail = email.trim().toLowerCase();
        const allowedStatuses = new Set(["PENDING", "APPROVED", "ACTIVE", "REJECTED", "SUSPENDED"]);
        const targetStatus = allowedStatuses.has(String(account_status).toUpperCase())
            ? String(account_status).toUpperCase()
            : "APPROVED";

        const created = await withTransaction(async (conn) => {
            const existing = await userModel.findByEmailWithAuth(normalizedEmail, conn);
            if (existing) {
                throw new AppError("An account with this email already exists.", 409);
            }

            const rawPassword = password || crypto.randomBytes(12).toString("base64url");
            const passwordHash = await bcrypt.hash(rawPassword, 12);

            const userId = await userModel.createUser(
                {
                    fullName: full_name.trim(),
                    email: normalizedEmail,
                    phone: phone ? phone.trim() : null,
                    passwordHash,
                    role: "CLIENT",
                    accountStatus: targetStatus
                },
                conn
            );

            const clientId = await clientModel.createClientProfile(
                {
                    userId,
                    companyName: company_name.trim(),
                    requirements: requirements ? requirements.trim() : null
                },
                conn
            );

            await notificationModel.logActivity(
                {
                    userId: req.user.id,
                    action: "CLIENT_CREATED",
                    entityType: "client",
                    entityId: clientId,
                    description: `Admin created client ${full_name.trim()} (${company_name.trim()}).`
                },
                conn
            );

            return clientModel.findClientById(clientId, conn);
        });

        return sendCreated(res, created, "Client created successfully.");
    } catch (error) {
        return next(error);
    }
};

const updateClient = async (req, res, next) => {
    try {
        const clientId = Number(req.params.id);
        if (!Number.isInteger(clientId) || clientId <= 0) {
            return next(new AppError("Invalid client ID.", 400));
        }

        const { full_name, phone, company_name, requirements, account_status } = req.body;

        const updated = await withTransaction(async (conn) => {
            const existing = await clientModel.findClientById(clientId, conn);
            if (!existing) {
                throw new AppError("Client not found.", 404);
            }

            await userModel.updateUserProfile(
                existing.user_id,
                {
                    fullName: (full_name !== undefined ? full_name : existing.full_name).trim(),
                    phone: phone !== undefined ? (phone ? phone.trim() : null) : existing.phone
                },
                conn
            );

            await clientModel.updateClientProfileByUserId(
                existing.user_id,
                {
                    companyName: (company_name !== undefined ? company_name : existing.company_name).trim(),
                    requirements: requirements !== undefined ? requirements : existing.requirements
                },
                conn
            );

            if (account_status) {
                await userModel.updateAccountStatus(existing.user_id, String(account_status).toUpperCase(), conn);
            }

            await notificationModel.logActivity(
                {
                    userId: req.user.id,
                    action: "CLIENT_UPDATED",
                    entityType: "client",
                    entityId: clientId,
                    description: `Admin updated client profile #${clientId} (${company_name || existing.company_name}).`
                },
                conn
            );

            return clientModel.findClientById(clientId, conn);
        });

        return sendSuccess(res, updated, "Client updated successfully.");
    } catch (error) {
        return next(error);
    }
};

const deleteOrDeactivateClient = async (req, res, next) => {
    try {
        const clientId = Number(req.params.id);
        if (!Number.isInteger(clientId) || clientId <= 0) {
            return next(new AppError("Invalid client ID.", 400));
        }

        const mode = req.query.mode === "deactivate" ? "deactivate" : "delete";

        const result = await withTransaction(async (conn) => {
            const existing = await clientModel.findClientById(clientId, conn);
            if (!existing) {
                throw new AppError("Client not found.", 404);
            }

            if (mode === "deactivate") {
                const nextStatus = existing.account_status === "SUSPENDED" ? "ACTIVE" : "SUSPENDED";
                await userModel.updateAccountStatus(existing.user_id, nextStatus, conn);
                await notificationModel.logActivity(
                    {
                        userId: req.user.id,
                        action: "CLIENT_STATUS_CHANGED",
                        entityType: "client",
                        entityId: clientId,
                        description: `Changed client ${existing.full_name} status to ${nextStatus}.`
                    },
                    conn
                );
                const updated = await clientModel.findClientById(clientId, conn);
                return { mode: "deactivate", client: updated };
            }

            await clientModel.deleteClientUserById(existing.user_id, conn);
            await notificationModel.logActivity(
                {
                    userId: req.user.id,
                    action: "CLIENT_DELETED",
                    entityType: "client",
                    entityId: clientId,
                    description: `Deleted client ${existing.full_name} (${existing.company_name}).`
                },
                conn
            );
            return { mode: "delete", clientId };
        });

        return sendSuccess(
            res,
            result.client || { client_id: result.clientId },
            result.mode === "deactivate" ? "Client status updated." : "Client deleted successfully."
        );
    } catch (error) {
        return next(error);
    }
};

const approveClient = async (req, res, next) => {
    try {
        const clientId = Number(req.params.id);
        if (!Number.isInteger(clientId) || clientId <= 0) {
            return next(new AppError("Invalid client ID.", 400));
        }

        const updated = await authService.updateClientApprovalStatus(req.user.id, clientId, "APPROVED");
        return sendSuccess(res, updated, "Client account approved successfully.");
    } catch (error) {
        return next(error);
    }
};

const rejectClient = async (req, res, next) => {
    try {
        const clientId = Number(req.params.id);
        if (!Number.isInteger(clientId) || clientId <= 0) {
            return next(new AppError("Invalid client ID.", 400));
        }

        const reason = req.body?.reason ? String(req.body.reason).trim() : "";
        const updated = await authService.updateClientApprovalStatus(req.user.id, clientId, "REJECTED", reason);
        return sendSuccess(res, updated, "Client account rejected.");
    } catch (error) {
        return next(error);
    }
};

module.exports = {
    listClients,
    getMyClientProfile,
    getClientById,
    createClient,
    updateClient,
    deleteOrDeactivateClient,
    approveClient,
    rejectClient
};
