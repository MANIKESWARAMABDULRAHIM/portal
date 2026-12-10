const { pool, withTransaction } = require("../config/db");
const userModel = require("../models/userModel");
const notificationModel = require("../models/notificationModel");
const { sendCreated } = require("../utils/responseHandler");

const submitInquiry = async (req, res, next) => {
    try {
        const { full_name, email, phone, company_name, subject, message } = req.body;

        const inquiry = await withTransaction(async (conn) => {
            const [result] = await conn.query(
                `INSERT INTO contact_inquiries (full_name, email, phone, company_name, subject, message)
                 VALUES (?, ?, ?, ?, ?, ?)`,
                [
                    full_name.trim(),
                    email.trim().toLowerCase(),
                    phone ? phone.trim() : null,
                    company_name ? company_name.trim() : null,
                    subject.trim(),
                    message.trim()
                ]
            );

            const inquiryId = result.insertId;
            const admins = await userModel.findAllAdmins(conn);
            for (const admin of admins) {
                await notificationModel.createNotification(
                    {
                        userId: admin.id,
                        title: "New Contact Inquiry",
                        message: `${full_name.trim()} (${email.trim()}) sent an inquiry: "${subject.trim()}".`,
                        notificationType: "CONTACT_INQUIRY",
                        relatedEntityType: "contact_inquiry",
                        relatedEntityId: inquiryId
                    },
                    conn
                );
            }

            const [rows] = await conn.query(
                `SELECT id, full_name, email, phone, company_name, subject, message, status, created_at
                 FROM contact_inquiries
                 WHERE id = ?`,
                [inquiryId]
            );
            return rows[0];
        });

        return sendCreated(
            res,
            inquiry,
            "Thank you for contacting BIT-BREAK. Our team will respond shortly."
        );
    } catch (error) {
        return next(error);
    }
};

module.exports = { submitInquiry };
