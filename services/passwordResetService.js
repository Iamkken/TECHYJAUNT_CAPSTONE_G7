
const crypto = require('crypto');
const bcrypt = require('bcrypt');
const pool = require('../config/db');
const sendEmail = require('./emailService');

const requestPasswordReset = async (email) => {
    const normalizedEmail = email.toLowerCase();

    // Check whether the email belongs to an existing user
    const userResult = await pool.query(
        'SELECT id FROM users WHERE email = $1',
        [normalizedEmail]
    );

    // Do not disclose whether an email is registered
    if (userResult.rows.length === 0) {
        return {
            success: true,
            message: 'If the account exists, a password reset OTP has been sent.'
        };
    }

    // Generate a six-digit OTP
    const otp = crypto.randomInt(100000, 1000000).toString();

    // Hash the OTP before storing it
    const otpHash = await bcrypt.hash(otp, 10);

    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await pool.query(
        `INSERT INTO password_reset_otps
        (email, otp_hash, expires_at, attempts, verified_at, reset_token_hash)
        VALUES ($1, $2, $3, 0, NULL, NULL)
        ON CONFLICT (email)
        DO UPDATE SET
            otp_hash = EXCLUDED.otp_hash,
            expires_at = EXCLUDED.expires_at,
            attempts = 0,
            verified_at = NULL,
            reset_token_hash = NULL,
            created_at = CURRENT_TIMESTAMP`,
        [normalizedEmail, otpHash, expiresAt]
    );

    // Send the OTP to the user's email
    await sendEmail(
        normalizedEmail,
        'HomeTrust Password Reset',
        `Your HomeTrust password reset code is ${otp}. It expires in 10 minutes.`
    );

    return {
        success: true,
        message: 'If the account exists, a password reset OTP has been sent.'
    };
};



const verifyPasswordResetOtp = async (email, otp) => {
    const normalizedEmail = email.toLowerCase();
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const result = await client.query(
            `SELECT *
             FROM password_reset_otps
             WHERE email = $1
             FOR UPDATE`,
            [normalizedEmail]
        );

        if (result.rows.length === 0) {
            await client.query('ROLLBACK');
            return {
                success: false,
                message: 'Invalid or expired OTP.'
            };
        }

        const resetRecord = result.rows[0];

        if (resetRecord.verified_at) {
            await client.query('ROLLBACK');
            return {
                success: false,
                message: 'This OTP has already been used.'
            };
        }

        if (new Date(resetRecord.expires_at) <= new Date()) {
            await client.query('ROLLBACK');
            return {
                success: false,
                message: 'OTP has expired. Request a new one.'
            };
        }

        if (resetRecord.attempts >= 5) {
            await client.query('ROLLBACK');
            return {
                success: false,
                message: 'Maximum OTP attempts exceeded. Request a new OTP.'
            };
        }

        const isValid = await bcrypt.compare(
            otp,
            resetRecord.otp_hash
        );

        if (!isValid) {
            await client.query(
                `UPDATE password_reset_otps
                 SET attempts = attempts + 1
                 WHERE email = $1`,
                [normalizedEmail]
            );

            await client.query('COMMIT');

            return {
                success: false,
                message: 'Incorrect OTP.'
            };
        }

        // Generate a secure temporary reset token
        const resetToken = crypto.randomBytes(32).toString('hex');

        // Store only its hash
        const resetTokenHash = await bcrypt.hash(resetToken, 10);

        const resetTokenExpiresAt = new Date(
            Date.now() + 10 * 60 * 1000
        );

        await client.query(
            `UPDATE password_reset_otps
     SET verified_at = CURRENT_TIMESTAMP,
         reset_token_hash = $1,
         reset_token_expires_at = $2
     WHERE email = $3`,
            [
                resetTokenHash,
                resetTokenExpiresAt,
                normalizedEmail
            ]
        );
        await client.query('COMMIT');

        return {
            success: true,
            message: 'OTP verified successfully.',
            reset_token: resetToken
        };

    } catch (error) {
        await client.query('ROLLBACK');
        throw error;

    } finally {
        client.release();
    }
};



const resetUserPassword = async (email, resetToken, newPassword) => {
    const normalizedEmail = email.toLowerCase();
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const result = await client.query(
            `SELECT *
             FROM password_reset_otps
             WHERE email = $1
             FOR UPDATE`,
            [normalizedEmail]
        );

        if (result.rows.length === 0) {
            await client.query('ROLLBACK');
            return {
                success: false,
                message: 'Invalid password reset request.'
            };
        }

        const resetRecord = result.rows[0];

        if (!resetRecord.verified_at || !resetRecord.reset_token_hash) {
            await client.query('ROLLBACK');
            return {
                success: false,
                message: 'Please verify your OTP first.'
            };
        }

        if (
            !resetRecord.reset_token_expires_at ||
            new Date(resetRecord.reset_token_expires_at) <= new Date()
        ) {
            await client.query('ROLLBACK');
            return {
                success: false,
                message: 'Password reset token has expired. Request a new OTP.'
            };
        }

        const isValidToken = await bcrypt.compare(
            resetToken,
            resetRecord.reset_token_hash
        );

        if (!isValidToken) {
            await client.query('ROLLBACK');
            return {
                success: false,
                message: 'Invalid password reset token.'
            };
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);

        await client.query(
            `UPDATE users
             SET password = $1,
                 token_version = token_version + 1
             WHERE email = $2`,
            [hashedPassword, normalizedEmail]
        );

        // Delete the reset record so the token cannot be reused
        await client.query(
            'DELETE FROM password_reset_otps WHERE email = $1',
            [normalizedEmail]
        );

        await client.query('COMMIT');

        return {
            success: true,
            message: 'Password reset successfully. Please log in again.'
        };

    } catch (error) {
        await client.query('ROLLBACK');
        throw error;

    } finally {
        client.release();
    }
};


module.exports = {
    requestPasswordReset, verifyPasswordResetOtp, resetUserPassword
};
