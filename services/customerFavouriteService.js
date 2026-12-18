const pool = require('../config/db');


// Retrieve a customer's saved artisans.
const getCustomerFavourites = async (customerId) => {
    const result = await pool.query(
        `SELECT
            cf.id,
            cf.artisan_id,
            ap.business_name,
            ap.bio,
            ap.location,
            ap.years_of_experience,
            ap.verification_status,
            cf.created_at

         FROM customer_favourites cf

         INNER JOIN artisan_profiles ap
            ON cf.artisan_id = ap.id

         INNER JOIN users u
            ON ap.user_id = u.id

         WHERE cf.customer_id = $1
           AND ap.verification_status = 'approved'
           AND u.is_email_verified = TRUE

         ORDER BY cf.created_at DESC`,
        [customerId]
    );

    return result.rows;
};


// Add an artisan to a customer's favourites.
const addCustomerFavourite = async (customerId, artisanId) => {
    const artisan = await pool.query(
        `SELECT ap.id
         FROM artisan_profiles ap
         INNER JOIN users u
            ON ap.user_id = u.id
         WHERE ap.id = $1
           AND ap.verification_status = 'approved'
           AND u.is_email_verified = TRUE`,
        [artisanId]
    );

    if (artisan.rows.length === 0) {
        throw new Error('ARTISAN_NOT_AVAILABLE');
    }

    const existingFavourite = await pool.query(
        `SELECT id
         FROM customer_favourites
         WHERE customer_id = $1
           AND artisan_id = $2`,
        [customerId, artisanId]
    );

    if (existingFavourite.rows.length > 0) {
        throw new Error('FAVOURITE_ALREADY_EXISTS');
    }

    const result = await pool.query(
        `INSERT INTO customer_favourites (
            customer_id,
            artisan_id
         )
         VALUES ($1, $2)
         RETURNING id, customer_id, artisan_id, created_at`,
        [customerId, artisanId]
    );

    return result.rows[0];
};


// Remove an artisan from a customer's favourites.
const removeCustomerFavourite = async (customerId, artisanId) => {
    const result = await pool.query(
        `DELETE FROM customer_favourites
         WHERE customer_id = $1
           AND artisan_id = $2
         RETURNING id, customer_id, artisan_id`,
        [customerId, artisanId]
    );

    return result.rows[0];
};


module.exports = {
    getCustomerFavourites,
    addCustomerFavourite,
    removeCustomerFavourite
};