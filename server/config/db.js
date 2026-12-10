
const path = require("path");
const mysql = require("mysql2/promise");
require("dotenv").config({ path: path.resolve(__dirname, "..", ".env") });

const poolConfig = {
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "company_portal",
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    dateStrings: ["DATE", "TIME"],
    ...(process.env.NODE_ENV !== "production" ? { allowPublicKeyRetrieval: true } : {})
};

const pool = mysql.createPool(poolConfig);

const connectDB = async () => {
    try {
        const connection = await pool.getConnection();
        await connection.ping();
        console.log("MySQL Database Connected Successfully!");
        connection.release();
        return true;
    } catch (error) {
        console.error("MySQL Connection Failed:", error.message);
        throw error;
    }
};

/**
 * Executes a callback inside a database transaction, rolling back on any error.
 */
const withTransaction = async (callback) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        const result = await callback(connection);
        await connection.commit();
        return result;
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
};

module.exports = { pool, poolConfig, connectDB, withTransaction };

