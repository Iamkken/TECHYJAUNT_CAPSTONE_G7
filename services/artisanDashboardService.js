
const pool = require('../config/db');

// Retrieve dashboard metrics for an artisan.
const getArtisanDashboard = async (userId) => {
    const result = await pool.query(
        `WITH artisan AS (
            SELECT id, business_name, verification_status
            FROM artisan_profiles
            WHERE user_id = $1
        )

        SELECT
            (SELECT id FROM artisan) AS artisan_profile_id,

            (SELECT business_name FROM artisan) AS business_name,

            (SELECT verification_status FROM artisan) AS verification_status,

            (
                SELECT COUNT(*)::int
                FROM bookings
                WHERE artisan_id = (SELECT id FROM artisan)
            ) AS total_bookings,

            (
                SELECT COUNT(*)::int
                FROM bookings
                WHERE artisan_id = (SELECT id FROM artisan)
                  AND status = 'pending'
            ) AS pending_bookings,

            (
                SELECT COUNT(*)::int
                FROM bookings
                WHERE artisan_id = (SELECT id FROM artisan)
                  AND status = 'accepted'
            ) AS accepted_bookings,

            (
                SELECT COUNT(*)::int
                FROM bookings
                WHERE artisan_id = (SELECT id FROM artisan)
                  AND status = 'declined'
            ) AS declined_bookings,

            (
                SELECT COUNT(*)::int
                FROM bookings
                WHERE artisan_id = (SELECT id FROM artisan)
                  AND status = 'in_progress'
            ) AS in_progress_bookings,

            (
                SELECT COUNT(*)::int
                FROM bookings
                WHERE artisan_id = (SELECT id FROM artisan)
                  AND status = 'awaiting_customer_confirmation'
            ) AS awaiting_customer_confirmation,

            (
                SELECT COUNT(*)::int
                FROM bookings
                WHERE artisan_id = (SELECT id FROM artisan)
                  AND status = 'completion_disputed'
            ) AS completion_disputed,

            (
                SELECT COUNT(*)::int
                FROM bookings
                WHERE artisan_id = (SELECT id FROM artisan)
                  AND status = 'completed'
            ) AS completed_bookings,

            (
                SELECT COUNT(*)::int
                FROM bookings
                WHERE artisan_id = (SELECT id FROM artisan)
                  AND status = 'cancelled'
            ) AS cancelled_bookings,

            (
                SELECT COUNT(*)::int
                FROM artisan_services
                WHERE artisan_id = (SELECT id FROM artisan)
            ) AS total_services,

            (
                SELECT COUNT(*)::int
                FROM artisan_portfolio
                WHERE artisan_id = (SELECT id FROM artisan)
            ) AS total_portfolio_images,

            (
                SELECT COUNT(*)::int
                FROM reviews
                WHERE artisan_id = (SELECT id FROM artisan)
            ) AS total_reviews,

            (
                SELECT ROUND(AVG(rating)::numeric, 2)
                FROM reviews
                WHERE artisan_id = (SELECT id FROM artisan)
            ) AS average_rating,

            (
                SELECT COUNT(*)::int
                FROM notifications
                WHERE user_id = $1
                  AND is_read = FALSE
            ) AS unread_notifications`,
        [userId]
    );

    return result.rows[0];
};

module.exports = {
    getArtisanDashboard
};
