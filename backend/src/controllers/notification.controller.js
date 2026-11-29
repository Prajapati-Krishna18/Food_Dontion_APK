
import {
    getUserNotifications,
    getUnreadNotificationCount,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    createNotification
} from "../services/notification.service.js";

// Get all notifications
const getNotificationsController = async (req, res) => {
    try {
        const userId = req.user.userId;
        const notifications = await getUserNotifications(userId);

        return res.status(200).json({
            success: true,
            message: "Notifications fetched successfully",
            count: notifications.length,
            data: notifications,
        });
    } catch (error) {
        console.error("Get notifications error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch notifications",
        });
    }
};

// Get unread notification count
const getUnreadCountController = async (req, res) => {
    try {
        const userId = req.user.userId;
        const count = await getUnreadNotificationCount(userId);

        return res.status(200).json({
            success: true,
            message: "Unread notification count fetched successfully",
            data: { count },
        });
    } catch (error) {
        console.error("Unread notification count error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch unread notification count",
        });
    }
};

// Mark one notification as read
const markNotificationAsReadController = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { notificationId } = req.params;

        const notification = await markNotificationAsRead(
            userId,
            notificationId
        );

        return res.status(200).json({
            success: true,
            message: "Notification marked as read",
            data: notification,
        });
    } catch (error) {
        if (error.message === "Notification not found") {
            return res.status(404).json({
                success: false,
                message: error.message,
            });
        }

        console.error("Mark notification as read error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update notification",
        });
    }
};

// Mark all notifications as read
const markAllNotificationsAsReadController = async (req, res) => {
    try {
        const userId = req.user.userId;
        const result = await markAllNotificationsAsRead(userId);

        return res.status(200).json({
            success: true,
            message: "All notifications marked as read",
            data: {
                updatedCount: result.count,
            },
        });
    } catch (error) {
        console.error("Mark all notifications as read error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update notifications",
        });
    }
};


// Create a request for a food donation
const createDonationRequestController = async (req, res) => {
    try {
        const { donationId, message } = req.body;

        // Validate donation ID
        if (!donationId) {
            return res.status(400).json({
                success: false,
                message: "Donation ID is required",
            });
        }

        // Validate message
        if (
            message !== undefined &&
            message !== null &&
            typeof message !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Message must be a string",
            });
        }

        // Create donation request
        const donationRequest = await createDonationRequest(
            req.user.userId,
            donationId,
            message
        );

        const donorId = donationRequest.donation.donorId;

        // Create persistent notification and send real-time event
        try {
            const notificationMessage =
                `${donationRequest.recipient.fullName} requested your donation: ${donationRequest.donation.title}`;

            // Save notification in PostgreSQL
            const notification = await createNotification({
                userId: donorId,
                type: "NEW_DONATION_REQUEST",
                title: "New Donation Request",
                message: notificationMessage,
                data: {
                    requestId: donationRequest.id,
                    donationId: donationRequest.donation.id,
                    donationTitle: donationRequest.donation.title,
                    recipientId: donationRequest.recipient.id,
                    recipientName: donationRequest.recipient.fullName,
                },
            });

            console.log(
                `Notification saved successfully: ${notification.id}`
            );

            // Send real-time notification through Socket.IO
            const io = req.app.get("io");

            if (io && donorId) {
                io.to(`user:${donorId}`).emit("new_donation_request", {
                    id: notification.id,
                    type: notification.type,
                    title: notification.title,
                    message: notification.message,
                    isRead: notification.isRead,
                    createdAt: notification.createdAt,

                    request: {
                        id: donationRequest.id,
                        status: donationRequest.status,
                        message: donationRequest.message,
                        createdAt: donationRequest.createdAt,
                    },

                    donation: {
                        id: donationRequest.donation.id,
                        title: donationRequest.donation.title,
                        category: donationRequest.donation.category,
                    },

                    recipient: {
                        id: donationRequest.recipient.id,
                        fullName: donationRequest.recipient.fullName,
                    },
                });

                console.log(
                    `Real-time notification sent to donor: ${donorId}`
                );
            }
        } catch (notificationError) {
            console.error(
                "Notification creation or Socket.IO error:",
                notificationError
            );
        }

        // Send API response
        return res.status(201).json({
            success: true,
            message: "Donation request created successfully",
            data: donationRequest,
        });

    } catch (error) {
        const errorMessages = {
            "Donation not found": 404,
            "You cannot request your own donation": 403,
            "This donation is no longer available": 400,
            "You have already requested this donation": 409,
        };

        const statusCode = errorMessages[error.message];

        if (statusCode) {
            return res.status(statusCode).json({
                success: false,
                message: error.message,
            });
        }

        console.error("Create donation request error:", error);

        return res.status(500).json({
            success: false,
            message: "Something went wrong while creating donation request",
        });
    }
};


export {
    getNotificationsController,
    getUnreadCountController,
    markNotificationAsReadController,
    markAllNotificationsAsReadController,
};
