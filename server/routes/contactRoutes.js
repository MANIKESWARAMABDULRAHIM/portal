const express = require("express");
const rateLimit = require("express-rate-limit");
const { body } = require("express-validator");
const contactController = require("../controllers/contactController");
const { validateRequest } = require("../middleware/validationMiddleware");

const router = express.Router();

const contactLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: process.env.NODE_ENV === "test" ? 100 : 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many contact submissions. Please try again later."
    }
});

const contactValidation = [
    body("full_name").trim().isLength({ min: 2, max: 150 }).withMessage("Full name must be 2-150 characters."),
    body("email").trim().isEmail().withMessage("Please provide a valid email address.").normalizeEmail(),
    body("phone").optional({ nullable: true, checkFalsy: true }).trim().isLength({ min: 6, max: 30 }),
    body("company_name").optional({ nullable: true, checkFalsy: true }).trim().isLength({ max: 200 }),
    body("subject").trim().isLength({ min: 3, max: 200 }).withMessage("Subject must be 3-200 characters."),
    body("message").trim().isLength({ min: 10, max: 3000 }).withMessage("Message must be 10-3000 characters.")
];

router.post("/", contactLimiter, contactValidation, validateRequest, contactController.submitInquiry);

module.exports = router;
