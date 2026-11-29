const express = require("express");
const router = express.Router();

const {
    authenticateUser,
} = require("../middlewares/auth.middleware");

const {
    getNotificationsController,
    getUnreadCountController,
    markNotificationAsReadController,
    markAllNotificationsAsReadController,
} = require("../controllers/notification.controller");

// All notification routes require authentication
router.use(authenticateUser);

// Get all notifications
router.get("/", getNotificationsController);

// Get unread notification count
router.get("/unread-count", getUnreadCountController);

// Mark all notifications as read
router.patch("/read-all", markAllNotificationsAsReadController);

// Mark one notification as read
router.patch("/:notificationId/read", markNotificationAsReadController);

module.exports = router;