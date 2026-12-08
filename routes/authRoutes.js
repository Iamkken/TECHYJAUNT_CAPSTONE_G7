const express = require('express');
const router = express.Router();
const authenticateUser = require('../middleware/authMiddleware');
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


// User registration
router.post('/register', register);

// Email verification
router.post('/verify-email', verifyEmail);

// User login
router.post('/login', login);

// User logout
router.post('/logout', authenticateUser, logout);

// Password reset routes
router.post('/forgot-password', requestReset);
router.post('/verify-reset-otp', verifyResetOtp);
router.post('/reset-password', resetPassword);

module.exports = router;