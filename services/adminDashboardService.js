
const pool = require('../config/db');

// Retrieve platform-wide dashboard metrics for an administrator.
const getAdminDashboard = async () => {
    const result = await pool.query(
        `SELECT
            -- User overview
            (
                SELECT COUNT(*)::int
                FROM users
            ) AS total_users,

            (
                SELECT COUNT(*)::int
                FROM users
                WHERE role = 'customer'
            ) AS total_customers,

            (
                SELECT COUNT(*)::int
                FROM users
                WHERE role = 'artisan'
            ) AS total_artisans,

            (
                SELECT COUNT(*)::int
                FROM users
                WHERE role = 'admin'
            ) AS total_admins,

            (
                SELECT COUNT(*)::int
                FROM users
                WHERE account_status = 'active'
            ) AS active_users,

            (
                SELECT COUNT(*)::int
                FROM users
                WHERE account_status = 'suspended'
            ) AS suspended_users,

            (
                SELECT COUNT(*)::int
                FROM users
                WHERE account_status = 'removed'
            ) AS removed_users,

            (
                SELECT COUNT(*)::int
                FROM users
                WHERE is_email_verified = TRUE
            ) AS verified_users,

            (
                SELECT COUNT(*)::int
                FROM users
                WHERE is_email_verified = FALSE
            ) AS unverified_users,

            -- Artisan verification overview
            (
                SELECT COUNT(*)::int
                FROM artisan_profiles
            ) AS total_artisan_profiles,

            (
                SELECT COUNT(*)::int
                FROM artisan_profiles
                WHERE verification_status = 'pending'
            ) AS pending_artisan_profiles,

            (
                SELECT COUNT(*)::int
                FROM artisan_profiles
                WHERE verification_status = 'approved'
            ) AS approved_artisan_profiles,

            (
                SELECT COUNT(*)::int
                FROM artisan_profiles
                WHERE verification_status = 'rejected'
            ) AS rejected_artisan_profiles,

            (
                SELECT COUNT(*)::int
                FROM artisan_verifications
                WHERE status = 'pending'
            ) AS pending_verification_submissions,

            -- Booking overview
            (
                SELECT COUNT(*)::int
                FROM bookings
            ) AS total_bookings,

            (
                SELECT COUNT(*)::int
                FROM bookings
                WHERE status = 'pending'
            ) AS pending_bookings,

            (
                SELECT COUNT(*)::int
                FROM bookings
                WHERE status = 'accepted'
            ) AS accepted_bookings,

            (
                SELECT COUNT(*)::int
                FROM bookings
                WHERE status = 'declined'
            ) AS declined_bookings,

            (
                SELECT COUNT(*)::int
                FROM bookings
                WHERE status = 'in_progress'
            ) AS in_progress_bookings,

            (
                SELECT COUNT(*)::int
                FROM bookings
                WHERE status = 'awaiting_customer_confirmation'
            ) AS awaiting_customer_confirmation,

            (
                SELECT COUNT(*)::int
                FROM bookings
                WHERE status = 'completion_disputed'
            ) AS completion_disputed,

            (
                SELECT COUNT(*)::int
                FROM bookings
                WHERE status = 'completed'
            ) AS completed_bookings,

            (
                SELECT COUNT(*)::int
                FROM bookings
                WHERE status = 'cancelled'
            ) AS cancelled_bookings,

            -- Complaint overview
            (
                SELECT COUNT(*)::int
                FROM complaints
            ) AS total_complaints,

            (
                SELECT COUNT(*)::int
                FROM complaints
                WHERE status = 'open'
            ) AS open_complaints,

            (
                SELECT COUNT(*)::int
                FROM complaints
                WHERE status = 'under_review'
            ) AS complaints_under_review,

            (
                SELECT COUNT(*)::int
                FROM complaints
                WHERE status = 'closed'
            ) AS closed_complaints,

            (
                SELECT COUNT(*)::int
                FROM complaints
                WHERE complaint_type = 'general'
            ) AS general_complaints,

            (
                SELECT COUNT(*)::int
                FROM complaints
                WHERE complaint_type = 'completion_dispute'
            ) AS completion_dispute_complaints,

            -- Review overview
            (
                SELECT COUNT(*)::int
                FROM reviews
            ) AS total_reviews,

            (
                SELECT ROUND(AVG(rating)::numeric, 2)
                FROM reviews
            ) AS average_rating,

            -- Payment overview
            (
                SELECT COUNT(*)::int
                FROM payments
            ) AS total_payments,

            (
                SELECT COUNT(*)::int
                FROM payments
                WHERE payment_status = 'successful'
            ) AS successful_payments,

            (
                SELECT COUNT(*)::int
                FROM payments
                WHERE payment_status = 'pending'
            ) AS pending_payments,

            (
                SELECT COUNT(*)::int
                FROM payments
                WHERE payment_status = 'failed'
            ) AS failed_payments,

            (
                SELECT COALESCE(SUM(amount), 0)::numeric(14, 2)
                FROM payments
                WHERE payment_status = 'successful'
            ) AS total_successful_payment_amount,

            (
                SELECT COALESCE(SUM(amount), 0)::numeric(14, 2)
                FROM payments
                WHERE payment_status = 'successful'
                  AND payment_type = 'subscription'
            ) AS successful_subscription_amount,

            (
                SELECT COALESCE(SUM(amount), 0)::numeric(14, 2)
                FROM payments
                WHERE payment_status = 'successful'
                  AND payment_type = 'verification'
            ) AS successful_verification_amount,

            (
                SELECT COALESCE(SUM(amount), 0)::numeric(14, 2)
                FROM payments
                WHERE payment_status = 'successful'
                  AND payment_type = 'featured_listing'
            ) AS successful_featured_listing_amount,

            -- Subscription overview
            (
                SELECT COUNT(*)::int
                FROM subscriptions
            ) AS total_subscriptions,

            (
                SELECT COUNT(*)::int
                FROM subscriptions
                WHERE status = 'active'
            ) AS active_subscriptions,

            (
                SELECT COUNT(*)::int
                FROM subscriptions
                WHERE status = 'expired'
            ) AS expired_subscriptions,

            (
                SELECT COUNT(*)::int
                FROM subscriptions
                WHERE status = 'cancelled'
            ) AS cancelled_subscriptions,

            (
                SELECT COUNT(*)::int
                FROM subscriptions
                WHERE status = 'active'
                  AND plan_name = 'standard'
            ) AS active_standard_subscriptions,

            (
                SELECT COUNT(*)::int
                FROM subscriptions
                WHERE status = 'active'
                  AND plan_name = 'premium'
            ) AS active_premium_subscriptions,

            -- Featured listing overview
            (
                SELECT COUNT(*)::int
                FROM featured_listings
            ) AS total_featured_listings,

            (
                SELECT COUNT(*)::int
                FROM featured_listings
                WHERE status = 'pending'
            ) AS pending_featured_listings,

            (
                SELECT COUNT(*)::int
                FROM featured_listings
                WHERE status = 'active'
            ) AS active_featured_listings,

            (
                SELECT COUNT(*)::int
                FROM featured_listings
                WHERE status = 'expired'
            ) AS expired_featured_listings,

            -- Platform notifications
            (
                SELECT COUNT(*)::int
                FROM notifications
                WHERE is_read = FALSE
            ) AS unread_notifications`
    );

    return result.rows[0];
};

module.exports = {
    getAdminDashboard
};
