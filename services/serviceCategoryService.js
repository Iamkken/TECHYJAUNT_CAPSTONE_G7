const pool = require('../config/db');

const createServiceCategory = async (categoryData) => {
    const { name, description } = categoryData;

    const result = await pool.query(
        `INSERT INTO service_categories (name, description)
         VALUES ($1, $2)
         RETURNING *`,
        [name, description || null]
    );

    return result.rows[0];
};


const getAllServiceCategories = async () => {
    const result = await pool.query(
        `SELECT * FROM service_categories
         ORDER BY name ASC`
    );

    return result.rows;
};

const updateServiceCategory = async (categoryId, categoryData) => {
    const { name, description } = categoryData;

    const result = await pool.query(
        `UPDATE service_categories
         SET
            name = COALESCE($1, name),
            description = COALESCE($2, description)
         WHERE id = $3
         RETURNING *`,
        [
            name ?? null,
            description ?? null,
            categoryId
        ]
    );

    return result.rows[0];
};


const deleteServiceCategory = async (categoryId) => {
    const result = await pool.query(
        `DELETE FROM service_categories
         WHERE id = $1
         RETURNING *`,
        [categoryId]
    );

    return result.rows[0];
};


module.exports = {
    createServiceCategory, getAllServiceCategories, updateServiceCategory, deleteServiceCategory
};