const crypto = require('crypto');
const bcrypt = require('bcrypt');

const pool = require('../config/db');
const sendEmail = require('./emailService');

const sendVerificationOtp = async (email, db = pool) => {
    // Generate a random six-digit OTP
    const otp = crypto.randomInt(100000, 1000000).toString();

    // Hash the OTP before storing it
    const otpHash = await bcrypt.hash(otp, 10);

    // OTP expires after 10 minutes
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    // Save OTP hash in the database
    await db.query(
        `INSERT INTO email_otps (email, otp_hash, expires_at, attempts, verified_at)
         VALUES ($1, $2, $3, 0, NULL)
         ON CONFLICT (email)
         DO UPDATE SET
            otp_hash = EXCLUDED.otp_hash,
            expires_at = EXCLUDED.expires_at,
            attempts = 0,
            verified_at = NULL,
            created_at = CURRENT_TIMESTAMP`,
        [email.toLowerCase(), otpHash, expiresAt]
    );

    // Send the actual OTP to the user's email
    await sendEmail(
        email,
        'HomeTrust Email Verification',
        `Your HomeTrust verification code is ${otp}. It expires in 10 minutes.`
    );
};

module.exports = sendVerificationOtp;