const { AppError } = require("../utils/responseHandler");

const notFoundHandler = (req, _res, next) => {
    next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, _req, res, _next) => {
    let statusCode = err.statusCode || 500;
    let message = err.message || "Internal server error";
    let errors = err.errors || null;

    // Handle common MySQL errors cleanly without leaking internal SQL details
    if (err.code === "ER_DUP_ENTRY") {
        statusCode = 409;
        message = "A record with this unique value already exists.";
    } else if (err.code === "ER_NO_REFERENCED_ROW_2") {
        statusCode = 400;
        message = "Referenced record does not exist.";
    } else if (err.code === "ER_ROW_IS_REFERENCED_2") {
        statusCode = 409;
        message = "Cannot delete record because related records exist.";
    } else if (err.name === "JsonWebTokenError") {
        statusCode = 401;
        message = "Invalid authentication token.";
    } else if (err.name === "TokenExpiredError") {
        statusCode = 401;
        message = "Authentication token has expired.";
    } else if (err.type === "entity.too.large") {
        statusCode = 413;
        message = "Request payload exceeds the maximum allowed size.";
    }

    if (statusCode >= 500) {
        console.error("[Server Error]:", err.stack || err.message);
        if (process.env.NODE_ENV === "production") {
            message = "An unexpected server error occurred.";
        }
    }

    const response = {
        success: false,
        message
    };
    if (errors) {
        response.errors = errors;
    }

    return res.status(statusCode).json(response);
};

module.exports = { notFoundHandler, errorHandler };
