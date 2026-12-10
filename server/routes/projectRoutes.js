const express = require("express");
const { body } = require("express-validator");
const projectController = require("../controllers/projectController");
const { authenticate } = require("../middleware/authMiddleware");
const { requireRole, requireApprovedAccount } = require("../middleware/roleMiddleware");
const { validateRequest } = require("../middleware/validationMiddleware");

const router = express.Router();

router.use(authenticate, requireApprovedAccount);

const PROJECT_STATUSES = ["PENDING", "ONGOING", "COMPLETED", "ON_HOLD", "CANCELLED"];
const PROJECT_PRIORITIES = ["LOW", "MEDIUM", "HIGH", "URGENT"];
const MILESTONE_STATUSES = ["PENDING", "IN_PROGRESS", "COMPLETED"];

const createProjectValidation = [
    body("client_id").isInt({ min: 1 }).withMessage("Valid client_id is required."),
    body("title").trim().isLength({ min: 2, max: 200 }).withMessage("Title must be 2-200 characters."),
    body("description").optional({ nullable: true }).isString(),
    body("requirements").optional({ nullable: true }).isString(),
    body("start_date").optional({ nullable: true, checkFalsy: true }).isISO8601(),
    body("expected_completion_date").optional({ nullable: true, checkFalsy: true }).isISO8601(),
    body("budget").optional({ nullable: true }).isFloat({ min: 0 }),
    body("priority").optional().isIn(PROJECT_PRIORITIES),
    body("status").optional().isIn(PROJECT_STATUSES),
    body("progress_percentage").optional().isInt({ min: 0, max: 100 }),
    body("assigned_user_ids").optional().isArray()
];

const updateProjectValidation = [
    body("client_id").optional().isInt({ min: 1 }),
    body("title").optional().trim().isLength({ min: 2, max: 200 }),
    body("description").optional({ nullable: true }).isString(),
    body("requirements").optional({ nullable: true }).isString(),
    body("start_date").optional({ nullable: true, checkFalsy: true }).isISO8601(),
    body("expected_completion_date").optional({ nullable: true, checkFalsy: true }).isISO8601(),
    body("budget").optional({ nullable: true }).isFloat({ min: 0 }),
    body("priority").optional().isIn(PROJECT_PRIORITIES),
    body("status").optional().isIn(PROJECT_STATUSES),
    body("progress_percentage").optional().isInt({ min: 0, max: 100 }),
    body("assigned_user_ids").optional().isArray()
];

const milestoneValidation = [
    body("title").trim().isLength({ min: 2, max: 200 }).withMessage("Milestone title must be 2-200 characters."),
    body("description").optional({ nullable: true }).isString(),
    body("due_date").optional({ nullable: true, checkFalsy: true }).isISO8601(),
    body("status").optional().isIn(MILESTONE_STATUSES)
];

router.get("/", projectController.listProjects);
router.get("/:id", projectController.getProjectById);

router.post("/", requireRole("ADMIN"), createProjectValidation, validateRequest, projectController.createProject);
router.put("/:id", requireRole("ADMIN"), updateProjectValidation, validateRequest, projectController.updateProject);
router.delete("/:id", requireRole("ADMIN"), projectController.deleteProject);

router.patch(
    "/:id/status",
    requireRole("ADMIN"),
    [body("status").isIn(PROJECT_STATUSES).withMessage("Invalid project status.")],
    validateRequest,
    projectController.updateProjectStatus
);

router.patch(
    "/:id/progress",
    requireRole("ADMIN"),
    [body("progress_percentage").isInt({ min: 0, max: 100 }).withMessage("Progress must be between 0 and 100.")],
    validateRequest,
    projectController.updateProjectProgress
);

router.get("/:id/milestones", projectController.listMilestones);
router.post(
    "/:id/milestones",
    requireRole("ADMIN"),
    milestoneValidation,
    validateRequest,
    projectController.addMilestone
);

module.exports = router;
