const express = require("express");
const rateLimit = require("express-rate-limit");
const { body } = require("express-validator");

const authController = require("../controllers/authController");
const { authenticate } = require("../middleware/authMiddleware");
const { requireRole, requireApprovedAccount } = require("../middleware/roleMiddleware");
const { validateRequest } = require("../middleware/validationMiddleware");

const router = express.Router();

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: process.env.NODE_ENV === "test" ? 200 : 30,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many authentication attempts. Please try again later."
    }
});

const registerValidation = [
    body("full_name").trim().isLength({ min: 2, max: 150 }).withMessage("Full name must be 2-150 characters."),
    body("email").trim().isEmail().withMessage("Please provide a valid email address.").normalizeEmail(),
    body("phone")
        .trim()
        .isLength({ min: 6, max: 30 })
        .withMessage("Phone number must be 6-30 characters."),
    body("company_name")
        .trim()
        .isLength({ min: 2, max: 200 })
        .withMessage("Company name must be 2-200 characters."),
    body("password")
        .isLength({ min: 8, max: 128 })
        .withMessage("Password must be at least 8 characters."),
    body("confirm_password")
        .custom((value, { req }) => value === req.body.password)
        .withMessage("Passwords do not match."),
    body("requirements").optional({ nullable: true }).isString().isLength({ max: 2000 })
];

const adminProvisionValidation = [
    body("full_name").trim().isLength({ min: 2, max: 150 }).withMessage("Full name must be 2-150 characters."),
    body("email").trim().isEmail().withMessage("Please provide a valid email address.").normalizeEmail(),
    body("phone").optional({ values: "falsy" }).trim().isLength({ min: 6, max: 30 }).withMessage("Phone number must be 6-30 characters."),
    body("password")
        .isLength({ min: 10, max: 128 })
        .withMessage("Administrator password must be at least 10 characters.")
];

const loginValidation = [
    body("email").trim().isEmail().withMessage("Please provide a valid email address.").normalizeEmail(),
    body("password").notEmpty().withMessage("Password is required."),
    body("rememberMe").optional().isBoolean()
];

const profileValidation = [
    body("full_name").trim().isLength({ min: 2, max: 150 }).withMessage("Full name must be 2-150 characters."),
    body("email").optional().trim().isEmail().withMessage("Please provide a valid email address.").normalizeEmail(),
    body("phone").optional({ values: "falsy" }).trim().isLength({ min: 6, max: 30 }).withMessage("Phone number must be 6-30 characters."),
    body("company_name").optional({ values: "falsy" }).trim().isLength({ min: 2, max: 200 }),
    body("requirements").optional({ nullable: true }).isString().isLength({ max: 2000 })
];

const changePasswordValidation = [
    body("current_password").notEmpty().withMessage("Current password is required."),
    body("new_password")
        .isLength({ min: 8, max: 128 })
        .withMessage("New password must be at least 8 characters."),
    body("confirm_password")
        .custom((value, { req }) => value === req.body.new_password)
        .withMessage("Confirmation password does not match.")
];

router.post("/register", authLimiter, registerValidation, validateRequest, authController.register);
router.post("/login", authLimiter, loginValidation, validateRequest, authController.login);
router.post("/logout", authController.logout);

router.get("/me", authenticate, authController.getMe);
router.put("/profile", authenticate, requireApprovedAccount, profileValidation, validateRequest, authController.updateProfile);
router.put(
    "/change-password",
    authenticate,
    requireApprovedAccount,
    changePasswordValidation,
    validateRequest,
    authController.changePassword
);

// Restricted admin provisioning: only authenticated active ADMINs may create another ADMIN
router.post(
    "/admin/provision",
    authenticate,
    requireApprovedAccount,
    requireRole("ADMIN"),
    adminProvisionValidation,
    validateRequest,
    authController.provisionAdmin
);

module.exports = router;
