require('dotenv').config();

const bcrypt = require('bcrypt');
const pool = require('../config/db');

const createAdmin = async () => {
    try {
        const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PHONE, ADMIN_PASSWORD } = process.env;

        if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PHONE || !ADMIN_PASSWORD) {
            throw new Error('Admin environment variables are incomplete.');
        }

        const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 10);

        await pool.query(
            `INSERT INTO users
            (full_name, email, phone, password, role, is_email_verified)
            VALUES ($1, $2, $3, $4, 'admin', TRUE)`,
            [
                ADMIN_NAME,
                ADMIN_EMAIL.toLowerCase(),
                ADMIN_PHONE,
                hashedPassword
            ]
        );

        console.log('Admin account created successfully.');

    } catch (error) {
        console.error('Admin creation failed:', error.message);

    } finally {
        await pool.end();
    }
};

createAdmin();