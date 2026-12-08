const bcrypt = require('bcrypt');
const pool = require('../config/db');

const verifyOtp = async (email, otp) => {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const result = await client.query(
            'SELECT * FROM email_otps WHERE email = $1 FOR UPDATE',
            [email.toLowerCase()]
        );

        if (result.rows.length === 0) {
            await client.query('ROLLBACK');
            return { success: false, message: 'No OTP found for this email.' };
        }

        const record = result.rows[0];

        if (record.verified_at) {
            await client.query('ROLLBACK');
            return { success: false, message: 'Email already verified.' };
        }

        if (new Date() > new Date(record.expires_at)) {
            await client.query('ROLLBACK');
            return { success: false, message: 'OTP has expired.' };
        }

        if (record.attempts >= 5) {
            await client.query('ROLLBACK');
            return { success: false, message: 'Maximum OTP attempts exceeded.' };
        }

        const isMatch = await bcrypt.compare(otp, record.otp_hash);

        if (!isMatch) {
            await client.query(
                'UPDATE email_otps SET attempts = attempts + 1 WHERE email = $1',
                [email.toLowerCase()]
            );

            await client.query('COMMIT');

            return { success: false, message: 'Incorrect OTP.' };
        }

        const userUpdate = await client.query(
            'UPDATE users SET is_email_verified = TRUE WHERE email = $1',
            [email.toLowerCase()]
        );

        if (userUpdate.rowCount === 0) {
            await client.query('ROLLBACK');
            return { success: false, message: 'User account not found.' };
        }

        await client.query(
            'UPDATE email_otps SET verified_at = CURRENT_TIMESTAMP WHERE email = $1',
            [email.toLowerCase()]
        );

        await client.query('COMMIT');

        return { success: true, message: 'Email verified successfully.' };

    } catch (error) {
        await client.query('ROLLBACK');
        throw error;

    } finally {
        client.release();
    }
};

module.exports = verifyOtp;