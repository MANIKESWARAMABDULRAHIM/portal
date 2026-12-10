const express = require("express");
const { body } = require("express-validator");
const projectController = require("../controllers/projectController");
const { authenticate } = require("../middleware/authMiddleware");
const { requireRole, requireApprovedAccount } = require("../middleware/roleMiddleware");
const { validateRequest } = require("../middleware/validationMiddleware");

const router = express.Router();

router.use(authenticate, requireApprovedAccount, requireRole("ADMIN"));

router.put(
    "/:id",
    [
        body("title").optional().trim().isLength({ min: 2, max: 200 }),
        body("description").optional({ nullable: true }).isString(),
        body("due_date").optional({ nullable: true, checkFalsy: true }).isISO8601(),
        body("status").optional().isIn(["PENDING", "IN_PROGRESS", "COMPLETED"])
    ],
    validateRequest,
    projectController.updateMilestone
);

router.delete("/:id", projectController.deleteMilestone);

module.exports = router;
