const express = require('express');
const router = express.Router();

const authenticateUser = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');

const {
    getNotifications
} = require('../controllers/notificationController');

// Customers and artisans view their own notifications.
router.get(
    '/',
    authenticateUser,
    authorizeRoles('customer', 'artisan'),
    getNotifications
);

module.exports = router;