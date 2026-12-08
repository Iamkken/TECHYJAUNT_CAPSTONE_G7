
const pool = require('../config/db');

const searchArtisans = async (category, location) => {
    const result = await pool.query(
        `SELECT
            ap.id,
            ap.business_name,
            ap.bio,
            ap.years_of_experience,
            ap.location,
            ap.verification_status,

            -- Default artisans to Basic listing priority.
            COALESCE(active_plan.listing_priority, 1) AS listing_priority,

            ARRAY_AGG(DISTINCT sc.name)
                FILTER (WHERE sc.name IS NOT NULL) AS service_categories,

            COALESCE(
                JSON_AGG(
                    DISTINCT JSONB_BUILD_OBJECT(
                        'day_of_week', aa.day_of_week,
                        'start_time', aa.start_time,
                        'end_time', aa.end_time,
                        'is_available', aa.is_available
                    )
                ) FILTER (WHERE aa.id IS NOT NULL),
                '[]'
            ) AS availability

         FROM artisan_profiles ap

         -- Only include users who have verified their email.
         INNER JOIN users u
            ON ap.user_id = u.id
            AND u.is_email_verified = TRUE

         LEFT JOIN artisan_services ars
            ON ap.id = ars.artisan_id

         LEFT JOIN service_categories sc
            ON ars.category_id = sc.id

         LEFT JOIN artisan_availability aa
            ON ap.id = aa.artisan_id

         -- Retrieve the artisan's highest active subscription priority.
         LEFT JOIN LATERAL (
            SELECT sp.listing_priority
            FROM subscriptions s
            JOIN subscription_plans sp
                ON s.plan_name = sp.plan_name
            WHERE s.artisan_id = ap.id
                AND s.status = 'active'
                AND s.plan_name IN ('standard', 'premium')
                AND s.expiry_date > CURRENT_TIMESTAMP
            ORDER BY sp.listing_priority DESC
            LIMIT 1
         ) active_plan ON TRUE

         WHERE
            ap.verification_status = 'approved'

            AND ($1::TEXT IS NULL OR EXISTS (
                SELECT 1
                FROM artisan_services ars2
                JOIN service_categories sc2
                    ON ars2.category_id = sc2.id
                WHERE ars2.artisan_id = ap.id
                    AND sc2.name ILIKE '%' || $1 || '%'
            ))

            AND ($2::TEXT IS NULL OR
                ap.location ILIKE '%' || $2 || '%')

         GROUP BY ap.id, active_plan.listing_priority

         -- Premium first, Standard second, Basic last.
         ORDER BY
            COALESCE(active_plan.listing_priority, 1) DESC,
            ap.created_at DESC`,
        [category || null, location || null]
    );

    return result.rows;
};

module.exports = searchArtisans;


