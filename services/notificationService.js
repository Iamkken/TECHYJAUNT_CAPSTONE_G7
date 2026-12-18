
const pool = require('../config/db');

const getUserNotifications = async (userId) => {
    const result = await pool.query(
        `SELECT
            id,
            title,
            message,
            is_read,
            created_at
         FROM notifications
         WHERE user_id = $1
         ORDER BY created_at DESC`,
        [userId]
    );

    return {
        success: true,
        total: result.rows.length,
        notifications: result.rows
    };
};


// Mark one notification as read.
// Only the notification owner can perform this action.
const markNotificationAsRead = async (userId, notificationId) => {
    const result = await pool.query(
        `UPDATE notifications
         SET is_read = TRUE
         WHERE id = $1
           AND user_id = $2
         RETURNING id, title, message, is_read, created_at`,
        [notificationId, userId]
    );

    if (result.rows.length === 0) {
        const error = new Error('Notification not found.');
        error.statusCode = 404;
        throw error;
    }

    return {
        success: true,
        message: 'Notification marked as read.',
        notification: result.rows[0]
    };
};


// Mark all unread notifications belonging to the user as read.
const markAllNotificationsAsRead = async (userId) => {
    const result = await pool.query(
        `UPDATE notifications
         SET is_read = TRUE
         WHERE user_id = $1
           AND is_read IS DISTINCT FROM TRUE
         RETURNING id`,
        [userId]
    );

    return {
        success: true,
        message: 'All notifications marked as read.',
        updated_count: result.rowCount
    };
};

module.exports = {
    getUserNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead
};
