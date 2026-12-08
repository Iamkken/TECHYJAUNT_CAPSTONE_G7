
const pool = require('../config/db');

const createBooking = async (customerId, bookingData) => {
    const {
        artisan_id,
        category_id,
        service_description,
        service_location,
        preferred_date
    } = bookingData;

    const result = await pool.query(
        `INSERT INTO bookings
        (customer_id, artisan_id, category_id, service_description, service_location, preferred_date)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *`,
        [
            customerId,
            artisan_id,
            category_id,
            service_description,
            service_location,
            preferred_date
        ]
    );

    return result.rows[0];
};

const getCustomerBookings = async (customerId) => {
    const result = await pool.query(
        `SELECT
            b.*,
            ap.business_name AS artisan_name,
            sc.name AS category_name
         FROM bookings b
         JOIN artisan_profiles ap
            ON b.artisan_id = ap.id
         JOIN service_categories sc
            ON b.category_id = sc.id
         WHERE b.customer_id = $1
         ORDER BY b.created_at DESC`,
        [customerId]
    );

    return result.rows;
};

module.exports = {
    createBooking,
    getCustomerBookings
};

