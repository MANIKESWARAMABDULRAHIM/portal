const notificationService = require("../services/notificationService");
const { AppError, sendSuccess } = require("../utils/responseHandler");

const listNotifications = async (req, res, next) => {
    try {
        const result = await notificationService.getUserNotifications(req.user.id, req.query);
        return sendSuccess(res, result, "Notifications retrieved.");
    } catch (error) {
        return next(error);
    }
};

const markAsRead = async (req, res, next) => {
    try {
        const notificationId = Number(req.params.id);
        if (!Number.isInteger(notificationId) || notificationId <= 0) {
            return next(new AppError("Invalid notification ID.", 400));
        }
        await notificationService.markOneRead(notificationId, req.user.id);
        return sendSuccess(res, null, "Notification marked as read.");
    } catch (error) {
        return next(error);
    }
};

const markAllAsRead = async (req, res, next) => {
    try {
        const result = await notificationService.markAllRead(req.user.id);
        return sendSuccess(res, result, "All notifications marked as read.");
    } catch (error) {
        return next(error);
    }
};

module.exports = {
    listNotifications,
    markAsRead,
    markAllAsRead
};
