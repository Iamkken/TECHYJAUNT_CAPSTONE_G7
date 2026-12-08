
const pool = require('../config/db');

const getArtisanReviews = async (userId) => {
    const result = await pool.query(
        `SELECT
            r.id,
            r.booking_id,
            r.rating,
            r.comment,
            r.created_at,
            u.full_name AS customer_name
         FROM reviews r
         JOIN artisan_profiles ap
            ON r.artisan_id = ap.id
         JOIN users u
            ON r.customer_id = u.id
         WHERE ap.user_id = $1
         ORDER BY r.created_at DESC`,
        [userId]
    );

    const summary = await pool.query(
        `SELECT
            COUNT(*) AS total_reviews,
            COALESCE(ROUND(AVG(r.rating), 2), 0) AS average_rating
         FROM reviews r
         JOIN artisan_profiles ap
            ON r.artisan_id = ap.id
         WHERE ap.user_id = $1`,
        [userId]
    );

    return {
        summary: summary.rows[0],
        reviews: result.rows
    };
};

module.exports = { getArtisanReviews };
