
const pool = require('../config/db');

const getCustomerProfile = async (userId) => {
    const result = await pool.query(
        `SELECT
            id,
            full_name,
            email,
            phone,
            city,
            area,
            role,
            created_at,
            is_email_verified,
            account_status
         FROM users
         WHERE id = $1
           AND role = 'customer'`,
        [userId]
    );

    return result.rows[0];
};


const updateCustomerProfile = async (userId, profileData) => {
    const { full_name, phone, city, area } = profileData;

    const result = await pool.query(
        `UPDATE users
         SET
            full_name = COALESCE($1, full_name),
            phone = COALESCE($2, phone),
            city = COALESCE($3, city),
            area = COALESCE($4, area)
         WHERE id = $5
           AND role = 'customer'
         RETURNING
            id,
            full_name,
            email,
            phone,
            city,
            area,
            role,
            created_at,
            is_email_verified,
            account_status`,
        [
            full_name ?? null,
            phone ?? null,
            city ?? null,
            area ?? null,
            userId
        ]
    );

    return result.rows[0];
};


module.exports = {
    getCustomerProfile,
    updateCustomerProfile
};
