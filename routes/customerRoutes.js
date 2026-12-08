const express = require('express');
const router = express.Router();

const authenticateUser = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');
const { bookArtisan, getMyBookings } = require('../controllers/bookingController');
const { submitReview } = require('../controllers/reviewController');

// Customer dashboard
router.get(
    '/dashboard',
    authenticateUser,
    authorizeRoles('customer'),
    (req, res) => {
        res.json({
            message: 'Welcome to the HomeTrust Customer Dashboard.',
            user: req.user
        });
    }
);


// Customer creates a booking
router.post(
    '/bookings',
    authenticateUser,
    authorizeRoles('customer'),
    bookArtisan
);


// Customer retrieves their bookings
router.get(
    '/bookings',
    authenticateUser,
    authorizeRoles('customer'),
    getMyBookings
);


// Customer submits a review
router.post(
    '/reviews',
    authenticateUser,
    authorizeRoles('customer'),
    submitReview
);


module.exports = router;