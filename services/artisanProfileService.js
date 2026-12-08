
const pool = require('../config/db');

const createArtisanProfile = async (userId, profileData) => {
    const {
        business_name,
        bio,
        years_of_experience,
        location,
        address
    } = profileData;

    const result = await pool.query(
        `INSERT INTO artisan_profiles
        (user_id, business_name, bio, years_of_experience, location, address)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *`,
        [
            userId,
            business_name,
            bio,
            years_of_experience,
            location,
            address
        ]
    );

    return result.rows[0];
};


const getArtisanProfile = async (userId) => {
    const result = await pool.query(
        `SELECT
            ap.*,
            COALESCE(
                JSON_AGG(
                    JSON_BUILD_OBJECT(
                        'day_of_week', aa.day_of_week,
                        'start_time', aa.start_time,
                        'end_time', aa.end_time,
                        'is_available', aa.is_available
                    )
                ) FILTER (WHERE aa.id IS NOT NULL),
                '[]'
            ) AS availability
         FROM artisan_profiles ap
         LEFT JOIN artisan_availability aa
            ON ap.id = aa.artisan_id
         WHERE ap.user_id = $1
         GROUP BY ap.id`,
        [userId]
    );

    return result.rows[0];
};


const updateArtisanProfile = async (userId, profileData) => {
    const {
        business_name,
        bio,
        years_of_experience,
        location,
        address,
        availability
    } = profileData;

    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const result = await client.query(
            `UPDATE artisan_profiles
             SET
                business_name = COALESCE($1, business_name),
                bio = COALESCE($2, bio),
                years_of_experience = COALESCE($3, years_of_experience),
                location = COALESCE($4, location),
                address = COALESCE($5, address),
                updated_at = CURRENT_TIMESTAMP
             WHERE user_id = $6
             RETURNING *`,
            [
                business_name ?? null,
                bio ?? null,
                years_of_experience ?? null,
                location ?? null,
                address ?? null,
                userId
            ]
        );

        if (result.rows.length === 0) {
            await client.query('ROLLBACK');
            return null;
        }

        const artisanId = result.rows[0].id;

        if (availability !== undefined) {
            await client.query(
                `DELETE FROM artisan_availability
                 WHERE artisan_id = $1`,
                [artisanId]
            );

            for (const day of availability) {
                await client.query(
                    `INSERT INTO artisan_availability
                    (artisan_id, day_of_week, start_time, end_time, is_available)
                    VALUES ($1, $2, $3, $4, $5)`,
                    [
                        artisanId,
                        day.day_of_week,
                        day.start_time,
                        day.end_time,
                        day.is_available
                    ]
                );
            }
        }

        await client.query('COMMIT');

        return result.rows[0];

    } catch (error) {
        await client.query('ROLLBACK');
        throw error;

    } finally {
        client.release();
    }
};


module.exports = {
    createArtisanProfile,
    getArtisanProfile,
    updateArtisanProfile
};
