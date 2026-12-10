const notificationModel = require("../models/notificationModel");
const userModel = require("../models/userModel");
const { AppError } = require("../utils/responseHandler");

const notifyAdmins = async (payload, conn) => {
    const admins = await userModel.findAllAdmins(conn);
    for (const admin of admins) {
        await notificationModel.createNotification({ userId: admin.id, ...payload }, conn);
    }
};

const notifyUser = async (userId, payload, conn) => {
    if (!userId) return null;
    return notificationModel.createNotification({ userId, ...payload }, conn);
};

const getUserNotifications = async (userId, query) => {
    return notificationModel.listByUserId(userId, {
        unreadOnly: query.unreadOnly === "true" || query.unreadOnly === true,
        page: query.page,
        limit: query.limit
    });
};

const markOneRead = async (notificationId, userId) => {
    const updated = await notificationModel.markAsRead(notificationId, userId);
    if (!updated) {
        throw new AppError("Notification not found.", 404);
    }
    return true;
};

const markAllRead = async (userId) => {
    const updatedCount = await notificationModel.markAllAsRead(userId);
    return { updatedCount };
};

module.exports = {
    notifyAdmins,
    notifyUser,
    getUserNotifications,
    markOneRead,
    markAllRead
};
