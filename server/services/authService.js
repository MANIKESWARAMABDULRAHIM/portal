const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { withTransaction } = require("../config/db");
const userModel = require("../models/userModel");
const clientModel = require("../models/clientModel");
const notificationModel = require("../models/notificationModel");
const { AppError } = require("../utils/responseHandler");

const BCRYPT_ROUNDS = 12;

const sanitizeUser = (row) => {
    if (!row) return null;
    const user = {
        id: row.id,
        full_name: row.full_name,
        email: row.email,
        phone: row.phone,
        role: row.role,
        account_status: row.account_status,
        created_at: row.created_at,
        updated_at: row.updated_at
    };

    if (row.role === "CLIENT") {
        user.client_id = row.client_id || null;
        user.company_name = row.company_name || null;
        user.requirements = row.requirements || null;
    }

    return user;
};

const signAuthToken = (user, rememberMe = false) => {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
        throw new AppError("Server JWT configuration is missing.", 500);
    }

    return jwt.sign(
        {
            sub: user.id,
            role: user.role
        },
        secret,
        {
            expiresIn: rememberMe ? process.env.JWT_EXPIRES_IN || "7d" : "1d"
        }
    );
};

const getCookieOptions = (rememberMe = false) => {
    const base = {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/"
    };
    if (rememberMe) {
        base.maxAge = 7 * 24 * 60 * 60 * 1000;
    }
    return base;
};

const registerClient = async ({ full_name, email, phone, company_name, password, requirements }) => {
    const normalizedEmail = email.trim().toLowerCase();

    return withTransaction(async (conn) => {
        const existing = await userModel.findByEmailWithAuth(normalizedEmail, conn);
        if (existing) {
            throw new AppError("An account with this email already exists.", 409);
        }

        const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
        const userId = await userModel.createUser(
            {
                fullName: full_name.trim(),
                email: normalizedEmail,
                phone: phone.trim(),
                passwordHash,
                role: "CLIENT",
                accountStatus: "PENDING"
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

        const admins = await userModel.findAllAdmins(conn);
        for (const admin of admins) {
            await notificationModel.createNotification(
                {
                    userId: admin.id,
                    title: "New Client Registration",
                    message: `${full_name.trim()} (${company_name.trim()}) registered and is awaiting approval.`,
                    notificationType: "CLIENT_REGISTERED",
                    relatedEntityType: "client",
                    relatedEntityId: clientId
                },
                conn
            );
        }

        await notificationModel.logActivity(
            {
                userId,
                action: "CLIENT_REGISTERED",
                entityType: "client",
                entityId: clientId,
                description: `Client registration submitted by ${normalizedEmail} (${company_name.trim()}).`
            },
            conn
        );

        const createdUser = await userModel.findSafeById(userId, conn);
        return sanitizeUser(createdUser);
    });
};

const provisionAdmin = async (actingAdminId, { full_name, email, phone, password }) => {
    const normalizedEmail = email.trim().toLowerCase();

    return withTransaction(async (conn) => {
        const existing = await userModel.findByEmailWithAuth(normalizedEmail, conn);
        if (existing) {
            throw new AppError("An account with this email already exists.", 409);
        }

        const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
        const userId = await userModel.createUser(
            {
                fullName: full_name.trim(),
                email: normalizedEmail,
                phone: phone ? phone.trim() : null,
                passwordHash,
                role: "ADMIN",
                accountStatus: "ACTIVE"
            },
            conn
        );

        await notificationModel.logActivity(
            {
                userId: actingAdminId,
                action: "ADMIN_PROVISIONED",
                entityType: "user",
                entityId: userId,
                description: `Administrator account provisioned for ${normalizedEmail}.`
            },
            conn
        );

        const created = await userModel.findSafeById(userId, conn);
        return sanitizeUser(created);
    });
};

const loginUser = async ({ email, password, rememberMe = false }) => {
    const normalizedEmail = email.trim().toLowerCase();
    const userRecord = await userModel.findByEmailWithAuth(normalizedEmail);

    if (!userRecord) {
        throw new AppError("Invalid email or password.", 401);
    }

    const isMatch = await bcrypt.compare(password, userRecord.password_hash);
    if (!isMatch) {
        throw new AppError("Invalid email or password.", 401);
    }

    if (userRecord.account_status === "REJECTED" || userRecord.account_status === "SUSPENDED") {
        throw new AppError(
            `Your account has been ${userRecord.account_status.toLowerCase()}. Please contact BIT-BREAK support.`,
            403
        );
    }

    const safeUser = sanitizeUser(userRecord);
    const token = signAuthToken(safeUser, Boolean(rememberMe));

    return {
        user: safeUser,
        token,
        cookieOptions: getCookieOptions(Boolean(rememberMe))
    };
};

const updateProfile = async (currentUser, { full_name, email, phone, company_name, requirements }) => {
    return withTransaction(async (conn) => {
        let nextEmail = null;
        if (email !== undefined) {
            const normalized = email.trim().toLowerCase();
            if (normalized !== currentUser.email) {
                const existing = await userModel.findByEmailWithAuth(normalized, conn);
                if (existing && existing.id !== currentUser.id) {
                    throw new AppError("Another account is already using this email address.", 409);
                }
                nextEmail = normalized;
            }
        }

        await userModel.updateUserProfile(
            currentUser.id,
            {
                fullName: full_name.trim(),
                email: nextEmail,
                phone: phone ? phone.trim() : null
            },
            conn
        );

        if (currentUser.role === "CLIENT") {
            await clientModel.updateClientProfileByUserId(
                currentUser.id,
                {
                    companyName: (company_name || currentUser.company_name || "").trim(),
                    requirements: requirements !== undefined ? requirements : currentUser.requirements
                },
                conn
            );
        }

        await notificationModel.logActivity(
            {
                userId: currentUser.id,
                action: "PROFILE_UPDATED",
                entityType: "user",
                entityId: currentUser.id,
                description: "Updated account profile information."
            },
            conn
        );

        const updated = await userModel.findSafeById(currentUser.id, conn);
        return sanitizeUser(updated);
    });
};

const changePassword = async (userId, { current_password, new_password }) => {
    const authUser = await userModel.findAuthById(userId);
    if (!authUser) {
        throw new AppError("User account not found.", 404);
    }

    const isValid = await bcrypt.compare(current_password, authUser.password_hash);
    if (!isValid) {
        throw new AppError("Current password is incorrect.", 400);
    }

    const isSame = await bcrypt.compare(new_password, authUser.password_hash);
    if (isSame) {
        throw new AppError("New password must differ from your current password.", 400);
    }

    const newHash = await bcrypt.hash(new_password, BCRYPT_ROUNDS);
    await userModel.updatePasswordHash(userId, newHash);

    await notificationModel.logActivity({
        userId,
        action: "PASSWORD_CHANGED",
        entityType: "user",
        entityId: userId,
        description: "Account password updated."
    });
};

const updateClientApprovalStatus = async (actingAdminId, clientId, nextStatus, reason = "") => {
    return withTransaction(async (conn) => {
        const client = await clientModel.findClientById(clientId, conn);
        if (!client) {
            throw new AppError("Client not found.", 404);
        }

        await userModel.updateAccountStatus(client.user_id, nextStatus, conn);

        const isApproved = nextStatus === "APPROVED";
        await notificationModel.createNotification(
            {
                userId: client.user_id,
                title: isApproved ? "Account Approved" : "Account Registration Update",
                message: isApproved
                    ? "Welcome to BIT-BREAK! Your client account has been approved and full portal access is now active."
                    : `Your client registration was not approved.${reason ? ` Reason: ${reason}` : ""}`,
                notificationType: isApproved ? "CLIENT_APPROVED" : "CLIENT_REJECTED",
                relatedEntityType: "client",
                relatedEntityId: client.client_id
            },
            conn
        );

        await notificationModel.logActivity(
            {
                userId: actingAdminId,
                action: isApproved ? "CLIENT_APPROVED" : "CLIENT_REJECTED",
                entityType: "client",
                entityId: client.client_id,
                description: `${isApproved ? "Approved" : "Rejected"} client ${client.full_name} (${client.company_name}).${reason ? ` Reason: ${reason}` : ""}`
            },
            conn
        );

        return clientModel.findClientById(clientId, conn);
    });
};

module.exports = {
    sanitizeUser,
    getCookieOptions,
    registerClient,
    provisionAdmin,
    loginUser,
    updateProfile,
    changePassword,
    updateClientApprovalStatus
};
