const express = require("express");
const { body } = require("express-validator");
const clientController = require("../controllers/clientController");
const { authenticate } = require("../middleware/authMiddleware");
const { requireRole, requireApprovedAccount } = require("../middleware/roleMiddleware");
const { validateRequest } = require("../middleware/validationMiddleware");

const router = express.Router();

router.use(authenticate, requireApprovedAccount);

const createClientValidation = [
    body("full_name").trim().isLength({ min: 2, max: 150 }).withMessage("Full name must be 2-150 characters."),
    body("email").trim().isEmail().withMessage("Please provide a valid email address.").normalizeEmail(),
    body("phone").optional({ nullable: true, checkFalsy: true }).trim().isLength({ min: 6, max: 30 }),
    body("company_name").trim().isLength({ min: 2, max: 200 }).withMessage("Company name is required."),
    body("requirements").optional({ nullable: true }).isString().isLength({ max: 2000 }),
    body("account_status")
        .optional()
        .isIn(["PENDING", "APPROVED", "ACTIVE", "REJECTED", "SUSPENDED"])
        .withMessage("Invalid account status."),
    body("password").optional({ nullable: true, checkFalsy: true }).isLength({ min: 8, max: 128 })
];

const updateClientValidation = [
    body("full_name").optional().trim().isLength({ min: 2, max: 150 }),
    body("phone").optional({ nullable: true, checkFalsy: true }).trim().isLength({ min: 6, max: 30 }),
    body("company_name").optional().trim().isLength({ min: 2, max: 200 }),
    body("requirements").optional({ nullable: true }).isString().isLength({ max: 2000 }),
    body("account_status").optional().isIn(["PENDING", "APPROVED", "ACTIVE", "REJECTED", "SUSPENDED"])
];

router.get("/me", requireRole("CLIENT"), clientController.getMyClientProfile);
router.get("/", requireRole("ADMIN"), clientController.listClients);
router.get("/:id", clientController.getClientById);

router.post("/", requireRole("ADMIN"), createClientValidation, validateRequest, clientController.createClient);
router.put("/:id", requireRole("ADMIN"), updateClientValidation, validateRequest, clientController.updateClient);
router.delete("/:id", requireRole("ADMIN"), clientController.deleteOrDeactivateClient);

router.patch("/:id/approve", requireRole("ADMIN"), clientController.approveClient);
router.patch(
    "/:id/reject",
    requireRole("ADMIN"),
    [body("reason").optional({ nullable: true }).isString().isLength({ max: 500 })],
    validateRequest,
    clientController.rejectClient
);

module.exports = router;
