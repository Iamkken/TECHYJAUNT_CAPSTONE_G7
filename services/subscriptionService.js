
const pool = require('../config/db');
const {
    initializeSubscriptionPayment
} = require('./paymentService');
const calculateExpiryDate = require('../utils/subscriptionDate');



// Start payment for a paid subscription.
const initiateSubscription = async (userId, planName) => {

    if (!['standard', 'premium'].includes(planName)) {
        return {
            success: false,
            message: 'Only Standard and Premium require payment.'
        };
    }

    return initializeSubscriptionPayment(userId, planName);
};


// Retrieve all available subscription plans.
const getSubscriptionPlans = async () => {
    const result = await pool.query(
        `SELECT plan_name, amount, listing_priority
         FROM subscription_plans
         ORDER BY listing_priority DESC`
    );

    return result.rows;
};

// Process artisan subscription requests.
const subscribeArtisan = async (userId, planName) => {

    // Confirm that the user has an artisan profile.
    const artisanResult = await pool.query(
        `SELECT id
         FROM artisan_profiles
         WHERE user_id = $1`,
        [userId]
    );

    if (artisanResult.rows.length === 0) {
        return {
            success: false,
            message: 'Artisan profile not found.'
        };
    }

    // Confirm that the selected plan exists.
    const planResult = await pool.query(
        `SELECT plan_name, amount
         FROM subscription_plans
         WHERE plan_name = $1`,
        [planName]
    );

    if (planResult.rows.length === 0) {
        return {
            success: false,
            message: 'Subscription plan not found.'
        };
    }

    // Basic is automatically assigned to every artisan.
    if (planName === 'basic') {
        return {
            success: false,
            message: 'Basic is the default plan and does not require manual activation.'
        };
    }

    // Paid subscriptions require verified payment.
    return {
        success: false,
        message: 'Payment integration is required to activate this paid plan.'
    };
};

// Retrieve the artisan's current plan and listing priority.
const getArtisanSubscription = async (userId) => {
    const result = await pool.query(
        `SELECT
            ap.id AS artisan_id,

            COALESCE(s.plan_name, 'basic') AS plan_name,
            COALESCE(s.amount, 0) AS amount,
            COALESCE(sp.listing_priority, 1) AS listing_priority,

            COALESCE(s.status, 'default') AS status,
            s.start_date,
            s.expiry_date

         FROM artisan_profiles ap

         LEFT JOIN LATERAL (
            SELECT
                sub.plan_name,
                sub.amount,
                sub.status,
                sub.start_date,
                sub.expiry_date
            FROM subscriptions sub
            WHERE sub.artisan_id = ap.id
                AND sub.plan_name IN ('standard', 'premium')
                AND sub.status = 'active'
                AND sub.expiry_date > CURRENT_TIMESTAMP
                AND sub.plan_name IN ('standard', 'premium')
            ORDER BY sub.start_date DESC
            LIMIT 1
         ) s ON TRUE

         LEFT JOIN subscription_plans sp
            ON s.plan_name = sp.plan_name

         WHERE ap.user_id = $1`,
        [userId]
    );

    if (result.rows.length === 0) {
        return null;
    }

    return result.rows[0];
};


module.exports = {
    getSubscriptionPlans,
    subscribeArtisan, getArtisanSubscription, initiateSubscription
};
