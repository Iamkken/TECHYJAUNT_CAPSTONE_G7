const pool = require('../config/db');

const assignServicesToArtisan = async (userId, categoryIds) => {
    const profileResult = await pool.query(
        `SELECT id FROM artisan_profiles
         WHERE user_id = $1`,
        [userId]
    );

    if (profileResult.rows.length === 0) {
        return null;
    }

    const artisanId = profileResult.rows[0].id;

    const result = await pool.query(
        `INSERT INTO artisan_services
        (artisan_id, category_id)
        SELECT $1, selected.category_id
        FROM UNNEST($2::INTEGER[]) AS selected(category_id)
        ON CONFLICT (artisan_id, category_id) DO NOTHING
        RETURNING *`,
        [artisanId, categoryIds]
    );

    return result.rows;
};


const getArtisanServices = async (userId) => {
    const result = await pool.query(
        `SELECT
            artisan_services.id,
            artisan_services.category_id,
            service_categories.name,
            service_categories.description
         FROM artisan_services
         JOIN artisan_profiles
            ON artisan_services.artisan_id = artisan_profiles.id
         JOIN service_categories
            ON artisan_services.category_id = service_categories.id
         WHERE artisan_profiles.user_id = $1
         ORDER BY service_categories.name ASC`,
        [userId]
    );

    return result.rows;
};


module.exports = {
    assignServicesToArtisan, getArtisanServices
};