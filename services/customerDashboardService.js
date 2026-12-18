
const pool = require('../config/db');

// Retrieve dashboard metrics for a customer.
const getCustomerDashboard = async (customerId) => {
    const result = await pool.query(
        `SELECT
            (
                SELECT COUNT(*)::int
                FROM bookings
                WHERE customer_id = $1
            ) AS total_bookings,

            (
                SELECT COUNT(*)::int
                FROM bookings
                WHERE customer_id = $1
                  AND status = 'pending'
            ) AS pending_bookings,

            (
                SELECT COUNT(*)::int
                FROM bookings
                WHERE customer_id = $1
                  AND status = 'accepted'
            ) AS accepted_bookings,

            (
                SELECT COUNT(*)::int
                FROM bookings
                WHERE customer_id = $1
                  AND status = 'declined'
            ) AS declined_bookings,

            (
                SELECT COUNT(*)::int
                FROM bookings
                WHERE customer_id = $1
                  AND status = 'in_progress'
            ) AS in_progress_bookings,

            (
                SELECT COUNT(*)::int
                FROM bookings
                WHERE customer_id = $1
                  AND status = 'awaiting_customer_confirmation'
            ) AS awaiting_customer_confirmation,

            (
                SELECT COUNT(*)::int
                FROM bookings
                WHERE customer_id = $1
                  AND status = 'completion_disputed'
            ) AS completion_disputed,

            (
                SELECT COUNT(*)::int
                FROM bookings
                WHERE customer_id = $1
                  AND status = 'completed'
            ) AS completed_bookings,

            (
                SELECT COUNT(*)::int
                FROM bookings
                WHERE customer_id = $1
                  AND status = 'cancelled'
            ) AS cancelled_bookings,

            (
                SELECT COUNT(*)::int
                FROM customer_favourites
                WHERE customer_id = $1
            ) AS total_favourites,

            (
                SELECT COUNT(*)::int
                FROM notifications
                WHERE user_id = $1
                  AND is_read = FALSE
            ) AS unread_notifications,

            (
                SELECT COUNT(*)::int
                FROM reviews
                WHERE customer_id = $1
            ) AS total_reviews`,
        [customerId]
    );

    return result.rows[0];
};

module.exports = {
    getCustomerDashboard
};
