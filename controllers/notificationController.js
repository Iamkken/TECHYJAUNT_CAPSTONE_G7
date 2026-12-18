
const {
    getUserNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead
} = require('../services/notificationService');

const getNotifications = async (req, res) => {
    try {
        const result = await getUserNotifications(req.user.id);

        return res.status(200).json(result);

    } catch (error) {
        console.error('Get notifications error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve notifications.'
        });
    }
};


// Mark one notification as read.
const markNotificationRead = async (req, res) => {
    try {
        const notificationId = Number(req.params.notificationId);

        if (!Number.isInteger(notificationId) || notificationId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid notification ID.'
            });
        }

        const result = await markNotificationAsRead(
            req.user.id,
            notificationId
        );

        return res.status(200).json(result);

    } catch (error) {
        console.error('Mark notification as read error:', error.message);

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : 'Unable to mark notification as read.'
        });
    }
};


// Mark all notifications as read.
const markAllNotificationsRead = async (req, res) => {
    try {
        const result = await markAllNotificationsAsRead(req.user.id);

        return res.status(200).json(result);

    } catch (error) {
        console.error('Mark all notifications as read error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to mark all notifications as read.'
        });
    }
};

module.exports = {
    getNotifications,
    markNotificationRead,
    markAllNotificationsRead
};
