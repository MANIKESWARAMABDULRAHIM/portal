const express = require("express");
const notificationController = require("../controllers/notificationController");
const { authenticate } = require("../middleware/authMiddleware");
const { requireApprovedAccount } = require("../middleware/roleMiddleware");

const router = express.Router();

router.use(authenticate, requireApprovedAccount);

router.get("/", notificationController.listNotifications);
router.patch("/read-all", notificationController.markAllAsRead);
router.patch("/:id/read", notificationController.markAsRead);

module.exports = router;
