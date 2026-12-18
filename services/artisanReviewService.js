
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

const getPublicArtisanReviews = async (artisanId, page, limit) => {
    const offset = (page - 1) * limit;

    const artisanResult = await pool.query(
        `SELECT ap.id
         FROM artisan_profiles ap
         JOIN users u ON u.id = ap.user_id
         WHERE ap.id = $1
           AND ap.verification_status = 'approved'
           AND u.is_email_verified = TRUE`,
        [artisanId]
    );

    if (artisanResult.rows.length === 0) {
        return null;
    }

    const summaryResult = await pool.query(
        `SELECT
            COUNT(*) AS total_reviews,
            COALESCE(ROUND(AVG(r.rating), 2), 0) AS average_rating
         FROM reviews r
         WHERE r.artisan_id = $1`,
        [artisanId]
    );

    const reviewsResult = await pool.query(
        `SELECT
            r.id,
            r.rating,
            r.comment,
            r.created_at,
            u.full_name AS customer_name
         FROM reviews r
         JOIN users u ON u.id = r.customer_id
         WHERE r.artisan_id = $1
         ORDER BY r.created_at DESC, r.id DESC
         LIMIT $2 OFFSET $3`,
        [artisanId, limit, offset]
    );

    const totalReviews = Number(summaryResult.rows[0].total_reviews);

    return {
        summary: {
            total_reviews: totalReviews,
            average_rating: Number(summaryResult.rows[0].average_rating)
        },
        pagination: {
            current_page: page,
            limit,
            total_records: totalReviews,
            total_pages: Math.ceil(totalReviews / limit),
            has_next_page: page * limit < totalReviews,
            has_previous_page: page > 1
        },
        reviews: reviewsResult.rows
    };
};

module.exports = {
    getArtisanReviews,
    getPublicArtisanReviews
};
