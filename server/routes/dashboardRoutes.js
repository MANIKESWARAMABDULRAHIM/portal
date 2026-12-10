const express = require("express");
const dashboardController = require("../controllers/dashboardController");
const { authenticate } = require("../middleware/authMiddleware");
const { requireRole, requireApprovedAccount } = require("../middleware/roleMiddleware");

const router = express.Router();

router.use(authenticate, requireApprovedAccount);

router.get("/admin", requireRole("ADMIN"), dashboardController.getAdminDashboard);
router.get("/client", requireRole("CLIENT"), dashboardController.getClientDashboard);

module.exports = router;
