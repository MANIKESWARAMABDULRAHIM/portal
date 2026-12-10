const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, ".env") });

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const rateLimit = require("express-rate-limit");

const { pool, connectDB } = require("./config/db");
const { AppError, sendSuccess } = require("./utils/responseHandler");
const { notFoundHandler, errorHandler } = require("./middleware/errorMiddleware");
const authRoutes = require("./routes/authRoutes");
const clientRoutes = require("./routes/clientRoutes");
const projectRoutes = require("./routes/projectRoutes");
const milestoneRoutes = require("./routes/milestoneRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const contactRoutes = require("./routes/contactRoutes");

const app = express();

// Trust first proxy when behind a reverse proxy in production
if (process.env.NODE_ENV === "production") {
    app.set("trust proxy", 1);
}

// Security headers
app.use(
    helmet({
        crossOriginResourcePolicy: { policy: "cross-origin" }
    })
);

// CORS configuration supporting credentials for HTTP-only cookies
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

app.use(
    cors({
        origin(origin, callback) {
            if (!origin || allowedOrigins.includes(origin)) {
                return callback(null, true);
            }
            return callback(new AppError("Origin not allowed by CORS", 403));
        },
        credentials: true,
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization"]
    })
);

// Request parsing with sensible payload size limits
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(cookieParser());

// General API rate limiter
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many requests from this IP, please try again later."
    }
});
app.use("/api", apiLimiter);

// Health check endpoint (verifies server + MySQL pool status)
app.get("/api/health", async (_req, res) => {
    let dbStatus = "disconnected";
    let dbError = null;
    try {
        await pool.query("SELECT 1 AS ok");
        dbStatus = "connected";
    } catch (err) {
        dbError = err.message;
    }

    const statusCode = dbStatus === "connected" ? 200 : 503;
    return res.status(statusCode).json({
        success: dbStatus === "connected",
        message: dbStatus === "connected" ? "BIT-BREAK API is healthy" : "Database connection unavailable",
        data: {
            service: "BIT-BREAK Portal API",
            environment: process.env.NODE_ENV || "development",
            database: dbStatus,
            ...(dbError ? { dbError } : {}),
            timestamp: new Date().toISOString()
        }
    });
});

// Root server status route (frontend runs separately on Vite/static host)
app.get("/", (_req, res) => {
    sendSuccess(
        res,
        {
            name: "BIT-BREAK API",
            version: "1.0.0",
            health: "/api/health",
            frontendUrl: allowedOrigins[0] || "http://localhost:5173"
        },
        "BIT-BREAK API server is running. Open the web portal at http://localhost:5173"
    );
});

// Root API banner
app.get("/api", (_req, res) => {
    sendSuccess(
        res,
        { name: "BIT-BREAK API", version: "1.0.0" },
        "Breaking Boundaries. Building Digital Futures."
    );
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/clients", clientRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/milestones", milestoneRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/contact", contactRoutes);

// 404 & centralized error handler
app.use(notFoundHandler);
app.use(errorHandler);

const PORT = Number(process.env.PORT) || 5000;

const startServer = async () => {
    try {
        await connectDB();
    } catch (error) {
        console.warn(
            "Warning: Starting API server without an active MySQL connection. Check server/.env DB_PASSWORD and database availability.",
            error.message
        );
    }

    const server = app.listen(PORT, () => {
        console.log(`BIT-BREAK Server listening on http://localhost:${PORT}`);
    });
    return server;
};

if (require.main === module) {
    startServer();
}

module.exports = { app, startServer };
