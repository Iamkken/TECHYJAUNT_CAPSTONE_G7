
const pool = require('../config/db');

const createReview = async (customerId, reviewData) => {
    const { booking_id, rating, comment } = reviewData;

    const result = await pool.query(
        `INSERT INTO reviews
        (booking_id, customer_id, artisan_id, rating, comment)
        SELECT
            b.id,
            b.customer_id,
            b.artisan_id,
            $3,
            $4
        FROM bookings b
        WHERE
            b.id = $1
            AND b.customer_id = $2
            AND b.status = 'completed'
        RETURNING *`,
        [booking_id, customerId, rating, comment]
    );

    return result.rows[0];
};

module.exports = { createReview };
