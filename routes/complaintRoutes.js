
const express = require('express');
const router = express.Router();

const authenticateUser = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');

const {
    submitComplaint,
    getMyComplaintsController
} = require('../controllers/complaintController');

// Customers and artisans can submit complaints.
router.post(
    '/',
    authenticateUser,
    authorizeRoles('customer', 'artisan'),
    submitComplaint
);

// Customers and artisans view their submitted complaints.
router.get(
    '/my-complaints',
    authenticateUser,
    authorizeRoles('customer', 'artisan'),
    getMyComplaintsController
);


module.exports = router;
