
const bcrypt = require('bcrypt');
const pool = require('../config/db');
const sendVerificationOtp = require('./otpService');
const jwt = require('jsonwebtoken');



const registerUser = async (userData) => {
    const { full_name, email, phone, password, role } = userData;

    const client = await pool.connect();

    try {
        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Start database transaction
        await client.query('BEGIN');

        // Create an unverified account
        const result = await client.query(
            `INSERT INTO users
            (full_name, email, phone, password, role, is_email_verified)
            VALUES ($1, $2, $3, $4, $5, FALSE)
            RETURNING id, full_name, email, role`,
            [
                full_name,
                email.toLowerCase(),
                phone,
                hashedPassword,
                role
            ]
        );

        const user = result.rows[0];

        // Save OTP and send verification email
        await sendVerificationOtp(user.email, client);

        // Commit only after successful email sending
        await client.query('COMMIT');

        return {
            message: 'Registration successful. Please verify your email.',
            user
        };

    } catch (error) {
        // Undo account and OTP creation if anything fails
        try {
            await client.query('ROLLBACK');
        } catch (rollbackError) {
            console.error('Registration rollback failed:', rollbackError);
        }

        throw error;

    } finally {
        // Release database connection
        client.release();
    }
};



const loginUser = async (email, password) => {
    // Find user by email
    const result = await pool.query(
        'SELECT * FROM users WHERE email = $1',
        [email.toLowerCase()]
    );

    if (result.rows.length === 0) {
        return {
            success: false,
            message: 'Invalid email or password.'
        };
    }

    const user = result.rows[0];

    // Check password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
        return {
            success: false,
            message: 'Invalid email or password.'
        };
    }

    // Check account status
    if (user.account_status === 'suspended') {
        return {
            success: false,
            statusCode: 403,
            message: 'Your account has been suspended.'
        };
    }

    if (user.account_status === 'removed') {
        return {
            success: false,
            statusCode: 403,
            message: 'Your account has been removed.'
        };
    }

    // Check email verification
    if (!user.is_email_verified) {
        return {
            success: false,
            message: 'Please verify your email before logging in.'
        };
    }

    // Generate JWT
    const token = jwt.sign(
        {
            id: user.id,
            role: user.role,
            token_version: user.token_version
        },
        process.env.JWT_SECRET,
        { expiresIn: '1d' }
    );

    return {
        success: true,
        message: 'Login successful.',
        token,
        user: {
            id: user.id,
            full_name: user.full_name,
            email: user.email,
            role: user.role
        }
    };
};


const logoutUser = async (userId) => {
    await pool.query(
        `UPDATE users
         SET token_version = token_version + 1
         WHERE id = $1`,
        [userId]
    );

    return {
        success: true,
        message: 'Logged out successfully.'
    };
};


module.exports = {
    registerUser,
    loginUser,
    logoutUser
};
