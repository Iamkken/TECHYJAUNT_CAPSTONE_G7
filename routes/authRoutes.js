const express = require('express');
const router = express.Router();
const authenticateUser = require('../middleware/authMiddleware');
const loginRateLimiter = require('../middleware/loginRateLimiter');
const {
    register,
    verifyEmail,
    login,
    logout
} = require('../controllers/authController');
const {
    requestReset,
    verifyResetOtp,
    resetPassword
} = require('../controllers/passwordResetController');


/**
 * @swagger
 * tags:
 *   name: Authentication
 *   description: User registration, login, email verification and password management
 */

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Register a new user
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - full_name
 *               - email
 *               - phone
 *               - password
 *               - role
 *             properties:
 *               full_name:
 *                 type: string
 *                 minLength: 3
 *                 maxLength: 150
 *                 example: John Doe
 *               email:
 *                 type: string
 *                 format: email
 *                 maxLength: 150
 *                 example: john@example.com
 *               phone:
 *                 type: string
 *                 minLength: 7
 *                 maxLength: 20
 *                 example: "08012345678"
 *               password:
 *                 type: string
 *                 minLength: 8
 *                 maxLength: 100
 *                 example: Password123
 *               role:
 *                 type: string
 *                 enum: [customer, artisan]
 *                 example: customer
 *     responses:
 *       201:
 *         description: Registration successful. Verification email sent.
 *         content:
 *           application/json:
 *             example:
 *               message: Registration successful. Please verify your email.
 *               user:
 *                 id: 12
 *                 full_name: John Doe
 *                 email: john@example.com
 *                 role: customer
 *       400:
 *         description: Invalid registration details.
 *       409:
 *         description: Email address is already registered.
 *       500:
 *         description: Registration failed.
 *
 * /api/auth/verify-email:
 *   post:
 *     summary: Verify a user's email address
 *     tags: [Authentication]
 *     description: Verifies the user's email using the OTP sent during registration. The OTP expires according to its stored expiry time, and a maximum of five incorrect attempts is permitted.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, otp]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: john@example.com
 *               otp:
 *                 type: string
 *                 example: "123456"
 *     responses:
 *       200:
 *         description: Email verified successfully.
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: Email verified successfully.
 *       400:
 *         description: Missing fields, incorrect or expired OTP, or email verification failure.
 *       500:
 *         description: Email verification failed.
 *
 * /api/auth/login:
 *   post:
 *     summary: Log in a user
 *     tags: [Authentication]
 *     description: Requires a verified email. Five failed login attempts per IP are allowed within a 15-minute window.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: john@example.com
 *               password:
 *                 type: string
 *                 example: Password123
 *     responses:
 *       200:
 *         description: Login successful. Returns a JWT valid for one day.
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: Login successful.
 *               token: YOUR_JWT_TOKEN
 *               user:
 *                 id: 12
 *                 full_name: John Doe
 *                 email: john@example.com
 *                 role: customer
 *       400:
 *         description: Invalid request body.
 *       401:
 *         description: Invalid email or password, or email not verified.
 *       403:
 *         description: Account suspended or removed.
 *       429:
 *         description: Too many failed login attempts from this IP address.
 *       500:
 *         description: Login failed.
 *
 * /api/auth/logout:
 *   post:
 *     summary: Log out the authenticated user
 *     tags: [Authentication]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Logged out successfully. Existing token is invalidated.
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: Logged out successfully.
 *       401:
 *         description: Missing, invalid, expired or revoked token.
 *       403:
 *         description: Account suspended or removed.
 *       500:
 *         description: Unable to log out.
 *
 * /api/auth/forgot-password:
 *   post:
 *     summary: Request a password reset OTP
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: john@example.com
 *     responses:
 *       200:
 *         description: Password reset request processed.
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: If the account exists, a password reset OTP has been sent.
 *       400:
 *         description: Invalid email address.
 *       500:
 *         description: Unable to process password reset request.
 *
 * /api/auth/verify-reset-otp:
 *   post:
 *     summary: Verify a password reset OTP
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, otp]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: john@example.com
 *               otp:
 *                 type: string
 *                 minLength: 6
 *                 maxLength: 6
 *                 pattern: '^[0-9]+$'
 *                 example: "123456"
 *     responses:
 *       200:
 *         description: OTP verified. Returns a temporary password reset token.
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: OTP verified successfully.
 *               reset_token: 64_character_hexadecimal_token
 *       400:
 *         description: Invalid, expired, incorrect or already-used OTP.
 *       500:
 *         description: Unable to verify password reset OTP.
 *
 * /api/auth/reset-password:
 *   post:
 *     summary: Reset a user's password
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, reset_token, new_password]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: john@example.com
 *               reset_token:
 *                 type: string
 *                 minLength: 64
 *                 maxLength: 64
 *                 pattern: '^[0-9a-fA-F]{64}$'
 *                 example: 0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef
 *               new_password:
 *                 type: string
 *                 minLength: 8
 *                 maxLength: 100
 *                 example: NewPassword123
 *     responses:
 *       200:
 *         description: Password reset successfully. Previous sessions are invalidated.
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: Password reset successfully. Please log in again.
 *       400:
 *         description: Invalid reset request, token or password.
 *       500:
 *         description: Unable to reset password.
 */



// User registration
router.post('/register', register);

// Email verification
router.post('/verify-email', verifyEmail);

// User login
router.post('/login', loginRateLimiter, login);

// User logout
router.post('/logout', authenticateUser, logout);

// Password reset routes
router.post('/forgot-password', requestReset);
router.post('/verify-reset-otp', verifyResetOtp);
router.post('/reset-password', resetPassword);

module.exports = router;