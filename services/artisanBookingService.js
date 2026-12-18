
const pool = require('../config/db');

const getArtisanBookings = async (userId) => {
    const result = await pool.query(
        `SELECT
            b.*,
            u.full_name AS customer_name
         FROM bookings b
         JOIN artisan_profiles ap
            ON b.artisan_id = ap.id
         JOIN users u
            ON b.customer_id = u.id
         WHERE ap.user_id = $1
         ORDER BY b.created_at DESC`,
        [userId]
    );

    return result.rows;
};



const respondToBooking = async (userId, bookingId, status) => {
    const result = await pool.query(
        `UPDATE bookings b
         SET
            status = $1,
            updated_at = CURRENT_TIMESTAMP
         FROM artisan_profiles ap
         WHERE
            b.artisan_id = ap.id
            AND ap.user_id = $2
            AND b.id = $3
            AND b.status = 'pending'
         RETURNING b.*`,
        [status, userId, bookingId]
    );

    return result.rows[0];
};




const updateBookingStatus = async (userId, bookingId, status) => {
    const result = await pool.query(
        `UPDATE bookings b
         SET
            status = $1,
            updated_at = CURRENT_TIMESTAMP
         FROM artisan_profiles ap
         WHERE
            b.artisan_id = ap.id
            AND ap.user_id = $2
            AND b.id = $3
            AND (
                (b.status = 'accepted' AND $1 = 'in_progress')
                OR
                (b.status = 'in_progress' AND $1 = 'awaiting_customer_confirmation')
            )
         RETURNING b.*`,
        [status, userId, bookingId]
    );

    return result.rows[0];
};


module.exports = {
    getArtisanBookings,
    respondToBooking, updateBookingStatus
};
