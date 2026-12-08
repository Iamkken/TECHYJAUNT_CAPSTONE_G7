
const express = require('express');
const router = express.Router();

const authenticateUser = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');

const {
    getPendingVerifications,
    getVerificationDocuments,
    reviewVerification
} = require('../controllers/adminVerificationController');

// Admin dashboard
router.get(
    '/dashboard',
    authenticateUser,
    authorizeRoles('admin'),
    (req, res) => {
        res.json({
            message: 'Welcome to the HomeTrust Admin Dashboard.'
        });
    }
);

// Get all pending artisan verifications
router.get(
    '/verifications/pending',
    authenticateUser,
    authorizeRoles('admin'),
    getPendingVerifications
);

// Retrieve secure document viewing links
router.get(
    '/verifications/:verificationId/documents',
    authenticateUser,
    authorizeRoles('admin'),
    getVerificationDocuments
);

// Approve or reject artisan verification
router.put(
    '/verifications/:verificationId/review',
    authenticateUser,
    authorizeRoles('admin'),
    reviewVerification
);

module.exports = router;
