const express = require('express');
const router = express.Router();

const {
    getPlans,
    subscribe, getMySubscription, initializePayment, verifyPayment
} = require('../controllers/subscriptionController');

const authenticateUser = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');

// Public route: view available subscription plans.
router.get('/plans', getPlans);

// Protected route: artisans can subscribe to a plan.
router.post(
    '/subscribe',
    authenticateUser,
    authorizeRoles('artisan'),
    subscribe
);

// Initialize payment for a paid subscription.
router.post(
    '/initialize-payment',
    authenticateUser,
    authorizeRoles('artisan'),
    initializePayment
);

// Verify payment and activate the subscription.
router.post(
    '/verify-payment',
    authenticateUser,
    authorizeRoles('artisan'),
    verifyPayment
);


// Retrieve the authenticated artisan's current subscription.
router.get(
    '/my-subscription',
    authenticateUser,
    authorizeRoles('artisan'),
    getMySubscription
);


module.exports = router;