const jwt = require("jsonwebtoken");
const userModel = require("../models/userModel");
const { AppError } = require("../utils/responseHandler");

const AUTH_COOKIE_NAME = "bitbreak_token";

const authenticate = async (req, _res, next) => {
    try {
        const token = req.cookies?.[AUTH_COOKIE_NAME];
        if (!token) {
            return next(new AppError("Authentication required. Please sign in.", 401));
        }

        const secret = process.env.JWT_SECRET;
        if (!secret) {
            return next(new AppError("Server authentication configuration error.", 500));
        }

        const decoded = jwt.verify(token, secret);
        const user = await userModel.findSafeById(decoded.sub);

        if (!user) {
            return next(new AppError("Account not found or no longer active.", 401));
        }

        if (user.account_status === "REJECTED" || user.account_status === "SUSPENDED") {
            return next(
                new AppError(
                    `Your account is currently ${user.account_status.toLowerCase()}. Please contact BIT-BREAK support.`,
                    403
                )
            );
        }

        req.user = user;
        return next();
    } catch (error) {
        return next(error);
    }
};

module.exports = { AUTH_COOKIE_NAME, authenticate };
