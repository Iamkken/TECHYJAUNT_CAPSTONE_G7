
const pool = require('../config/db');

const getArtisanDetails = async (artisanId) => {
    const result = await pool.query(
        `SELECT
            ap.id,
            ap.business_name,
            ap.bio,
            ap.years_of_experience,
            ap.location,

            COALESCE(
                (
                    SELECT json_agg(
                        json_build_object(
                            'id', sc.id,
                            'name', sc.name,
                            'description', sc.description,
                            'service_description', ars.service_description
                        )
                        ORDER BY sc.name
                    )
                    FROM artisan_services ars
                    JOIN service_categories sc
                        ON sc.id = ars.category_id
                    WHERE ars.artisan_id = ap.id
                ),
                '[]'::json
            ) AS service_categories,

            COALESCE(
                (
                    SELECT json_agg(
                        json_build_object(
                            'day_of_week', aa.day_of_week,
                            'start_time', aa.start_time,
                            'end_time', aa.end_time,
                            'is_available', aa.is_available
                        )
                        ORDER BY aa.id
                    )
                    FROM artisan_availability aa
                    WHERE aa.artisan_id = ap.id
                ),
                '[]'::json
            ) AS availability,

            COALESCE(
                (
                    SELECT json_agg(
                        json_build_object(
                            'id', portfolio.id,
                            'image_url', portfolio.image_url,
                            'created_at', portfolio.created_at
                        )
                        ORDER BY portfolio.created_at DESC
                    )
                    FROM artisan_portfolio portfolio
                    WHERE portfolio.artisan_id = ap.id
                ),
                '[]'::json
            ) AS portfolio,

            (
                SELECT COUNT(*)
                FROM reviews r
                WHERE r.artisan_id = ap.id
            ) AS total_reviews,

            (
                SELECT COALESCE(ROUND(AVG(r.rating), 2), 0)
                FROM reviews r
                WHERE r.artisan_id = ap.id
            ) AS average_rating

        FROM artisan_profiles ap
        JOIN users u
            ON u.id = ap.user_id
        WHERE ap.id = $1
          AND ap.verification_status = 'approved'
          AND u.is_email_verified = TRUE`,
        [artisanId]
    );

    return result.rows[0] || null;
};

module.exports = getArtisanDetails;
