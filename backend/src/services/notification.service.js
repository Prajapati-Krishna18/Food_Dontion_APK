
import prisma from "../config/prisma.js";

// Create a notification
const createNotification = async ({
    userId,
    type,
    title,
    message,
    data,
}) => {
    return await prisma.notification.create({
        data: {
            userId,
            type,
            title,
            message,
            data: data || undefined,
        },
    });
};

// Get all notifications for a user
const getUserNotifications = async (userId) => {
    return await prisma.notification.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
    });
};

// Get unread notification count
const getUnreadNotificationCount = async (userId) => {
    return await prisma.notification.count({
        where: {
            userId,
            isRead: false,
        },
    });
};

// Mark one notification as read
const markNotificationAsRead = async (userId, notificationId) => {
    const notification = await prisma.notification.findFirst({
        where: {
            id: notificationId,
            userId,
        },
    });

    if (!notification) {
        throw new Error("Notification not found");
    }

    return await prisma.notification.update({
        where: { id: notificationId },
        data: {
            isRead: true,
            readAt: new Date(),
        },
    });
};

// Mark all notifications as read
const markAllNotificationsAsRead = async (userId) => {
    return await prisma.notification.updateMany({
        where: {
            userId,
            isRead: false,
        },
        data: {
            isRead: true,
            readAt: new Date(),
        },
    });
};

export {
    createNotification,
    getUserNotifications,
    getUnreadNotificationCount,
    markNotificationAsRead,
    markAllNotificationsAsRead,
};
