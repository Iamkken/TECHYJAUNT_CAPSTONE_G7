const express = require('express');
const router = express.Router();
const { createProfile, getProfile, updateProfile } = require('../controllers/artisanProfileController');
const authenticateUser = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');
const {
    assignServices, getMyServices
} = require('../controllers/artisanServiceController');
const { getMyBookings, respondToBookingRequest, changeBookingStatus } = require('../controllers/artisanBookingController');
const { getMyReviews } = require('../controllers/artisanReviewController');
const { submitVerification } = require('../controllers/artisanVerificationController');
const uploadVerificationDocuments = require('../middleware/uploadVerificationDocuments');


// Artisan dashboard
router.get(
    '/dashboard',
    authenticateUser,
    authorizeRoles('artisan'),
    (req, res) => {
        res.json({
            message: 'Welcome to the HomeTrust Artisan Dashboard.',
            user: req.user
        });
    }
);


// Create artisan profile
router.post(
    '/profile',
    authenticateUser,
    authorizeRoles('artisan'),
    createProfile
);


// Get artisan profile
router.get(
    '/profile',
    authenticateUser,
    authorizeRoles('artisan'),
    getProfile
);


// Update artisan profile
router.put(
    '/profile',
    authenticateUser,
    authorizeRoles('artisan'),
    updateProfile
);

// Assign service categories to artisan
router.post(
    '/services',
    authenticateUser,
    authorizeRoles('artisan'),
    assignServices
);

// Get artisan's assigned service categories
router.get(
    '/services',
    authenticateUser,
    authorizeRoles('artisan'),
    getMyServices
);

// Get artisan's incoming bookings
router.get(
    '/bookings',
    authenticateUser,
    authorizeRoles('artisan'),
    getMyBookings
);


// Artisan accepts or declines a booking
router.put(
    '/bookings/:bookingId/respond',
    authenticateUser,
    authorizeRoles('artisan'),
    respondToBookingRequest
);


// Artisan updates booking progress
router.put(
    '/bookings/:bookingId/status',
    authenticateUser,
    authorizeRoles('artisan'),
    changeBookingStatus
);


// Artisan retrieves customer reviews
router.get(
    '/reviews',
    authenticateUser,
    authorizeRoles('artisan'),
    getMyReviews
);


// Submit artisan verification documents
router.post(
    '/verification',
    authenticateUser,
    authorizeRoles('artisan'),
    uploadVerificationDocuments,
    submitVerification
);


module.exports = router;