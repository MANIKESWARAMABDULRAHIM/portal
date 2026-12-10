const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");
require("dotenv").config({ path: path.resolve(__dirname, "..", ".env") });

async function initDatabase() {
    const schemaPath = path.join(__dirname, "schema.sql");
    const sql = fs.readFileSync(schemaPath, "utf8");

    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || "localhost",
        port: Number(process.env.DB_PORT) || 3306,
        user: process.env.DB_USER || "root",
        password: process.env.DB_PASSWORD || "",
        multipleStatements: true,
        ...(process.env.NODE_ENV !== "production" ? { allowPublicKeyRetrieval: true } : {})
    });

    try {
        await connection.query(sql);
        console.log("Database schema initialized successfully for:", process.env.DB_NAME || "company_portal");
    } finally {
        await connection.end();
    }
}

if (require.main === module) {
    initDatabase().catch((err) => {
        console.error("Failed to initialize database schema:", err.message);
        process.exit(1);
    });
}

module.exports = { initDatabase };
