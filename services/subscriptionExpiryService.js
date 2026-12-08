
const pool = require('../config/db');

// Mark expired paid subscriptions as expired.
const expireSubscriptions = async () => {
    const result = await pool.query(
        `UPDATE subscriptions
         SET status = 'expired'
         WHERE plan_name IN ('standard', 'premium')
            AND status = 'active'
            AND (
                expiry_date IS NULL
                OR expiry_date <= CURRENT_TIMESTAMP
            )`
    );

    return result.rowCount;
};

module.exports = expireSubscriptions;
