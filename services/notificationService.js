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

module.exports = {
    getUserNotifications
};