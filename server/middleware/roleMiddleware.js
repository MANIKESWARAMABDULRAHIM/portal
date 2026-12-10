const { AppError } = require("../utils/responseHandler");

const APPROVED_STATUSES = new Set(["APPROVED", "ACTIVE"]);

/**
 * Ensures the authenticated user holds one of the allowed roles.
 */
const requireRole = (...allowedRoles) => (req, _res, next) => {
    if (!req.user) {
        return next(new AppError("Authentication required.", 401));
    }

    if (!allowedRoles.includes(req.user.role)) {
        return next(new AppError("Access denied. Insufficient permissions.", 403));
    }

    return next();
};

/**
 * Blocks PENDING, REJECTED, or SUSPENDED accounts from accessing full portal functionality.
 */
const requireApprovedAccount = (req, _res, next) => {
    if (!req.user) {
        return next(new AppError("Authentication required.", 401));
    }

    if (!APPROVED_STATUSES.has(req.user.account_status)) {
        return next(
            new AppError(
                "Account pending administrator approval. Full portal access is restricted until approved.",
                403
            )
        );
    }

    return next();
};

module.exports = { requireRole, requireApprovedAccount };
