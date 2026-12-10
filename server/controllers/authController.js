const authService = require("../services/authService");
const { AUTH_COOKIE_NAME } = require("../middleware/authMiddleware");
const { sendSuccess, sendCreated } = require("../utils/responseHandler");

const register = async (req, res, next) => {
    try {
        const user = await authService.registerClient(req.body);
        return sendCreated(
            res,
            { user },
            "Registration submitted successfully. Your account is pending administrator approval."
        );
    } catch (error) {
        return next(error);
    }
};

const provisionAdmin = async (req, res, next) => {
    try {
        const admin = await authService.provisionAdmin(req.user.id, req.body);
        return sendCreated(res, { user: admin }, "Administrator account provisioned successfully.");
    } catch (error) {
        return next(error);
    }
};

const login = async (req, res, next) => {
    try {
        const { user, token, cookieOptions } = await authService.loginUser(req.body);
        res.cookie(AUTH_COOKIE_NAME, token, cookieOptions);
        return sendSuccess(
            res,
            { user },
            user.account_status === "PENDING"
                ? "Signed in. Your account is awaiting administrator approval."
                : "Signed in successfully."
        );
    } catch (error) {
        return next(error);
    }
};

const logout = async (_req, res) => {
    res.clearCookie(AUTH_COOKIE_NAME, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/"
    });
    return sendSuccess(res, null, "Signed out successfully.");
};

const getMe = async (req, res) => {
    return sendSuccess(res, { user: authService.sanitizeUser(req.user) }, "Authenticated user retrieved.");
};

const updateProfile = async (req, res, next) => {
    try {
        const updatedUser = await authService.updateProfile(req.user, req.body);
        return sendSuccess(res, { user: updatedUser }, "Profile updated successfully.");
    } catch (error) {
        return next(error);
    }
};

const changePassword = async (req, res, next) => {
    try {
        await authService.changePassword(req.user.id, req.body);
        return sendSuccess(res, null, "Password updated successfully.");
    } catch (error) {
        return next(error);
    }
};

module.exports = {
    register,
    provisionAdmin,
    login,
    logout,
    getMe,
    updateProfile,
    changePassword
};
