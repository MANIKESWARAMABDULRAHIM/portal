const express = require("express");
const { body } = require("express-validator");
const appointmentController = require("../controllers/appointmentController");
const { authenticate } = require("../middleware/authMiddleware");
const { requireRole, requireApprovedAccount } = require("../middleware/roleMiddleware");
const { validateRequest } = require("../middleware/validationMiddleware");

const router = express.Router();

router.use(authenticate, requireApprovedAccount);

const createValidation = [
    body("appointment_date").isISO8601().withMessage("Valid appointment_date (YYYY-MM-DD) is required."),
    body("start_time").notEmpty().withMessage("start_time is required."),
    body("end_time").optional({ nullable: true, checkFalsy: true }).isString(),
    body("meeting_type").optional().isString(),
    body("project_id").optional({ nullable: true, checkFalsy: true }).isInt({ min: 1 }),
    body("client_id").optional({ nullable: true, checkFalsy: true }).isInt({ min: 1 }),
    body("message").optional({ nullable: true }).isString().isLength({ max: 2000 })
];

const rescheduleValidation = [
    body("appointment_date").isISO8601().withMessage("Valid new appointment_date is required."),
    body("start_time").notEmpty().withMessage("New start_time is required."),
    body("end_time").optional({ nullable: true, checkFalsy: true }).isString(),
    body("admin_notes").optional({ nullable: true }).isString().isLength({ max: 1000 })
];

// Must precede /:id
router.get("/available-slots", appointmentController.getAvailableSlots);

router.get("/", appointmentController.listAppointments);
router.get("/:id", appointmentController.getAppointmentById);
router.post("/", createValidation, validateRequest, appointmentController.createAppointment);

router.patch(
    "/:id/approve",
    requireRole("ADMIN"),
    [body("admin_notes").optional({ nullable: true }).isString().isLength({ max: 1000 })],
    validateRequest,
    appointmentController.approveAppointment
);

router.patch(
    "/:id/reject",
    requireRole("ADMIN"),
    [
        body("reason").optional({ nullable: true }).isString().isLength({ max: 1000 }),
        body("rejection_reason").optional({ nullable: true }).isString().isLength({ max: 1000 })
    ],
    validateRequest,
    appointmentController.rejectAppointment
);

router.patch(
    "/:id/reschedule",
    requireRole("ADMIN"),
    rescheduleValidation,
    validateRequest,
    appointmentController.rescheduleAppointment
);

router.patch("/:id/cancel", appointmentController.cancelAppointment);
router.patch("/:id/complete", requireRole("ADMIN"), appointmentController.completeAppointment);

module.exports = router;
