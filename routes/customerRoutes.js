const express = require('express');
const router = express.Router();

const authenticateUser = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');
const { bookArtisan, getMyBookings } = require('../controllers/bookingController');
const { submitReview } = require('../controllers/reviewController');


/**
 * @swagger
 * tags:
 *   name: Customer
 *   description: Customer dashboard, bookings and reviews
 */

/**
 * @swagger
 * /api/customer/dashboard:
 *   get:
 *     summary: Get customer dashboard
 *     description: Returns the authenticated customer's dashboard information.
 *     tags: [Customer]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Customer dashboard retrieved successfully.
 *         content:
 *           application/json:
 *             example:
 *               message: Welcome to the HomeTrust Customer Dashboard.
 *               user:
 *                 id: 12
 *                 role: customer
 *       401:
 *         description: Missing, invalid, expired or revoked authentication token.
 *       403:
 *         description: User does not have customer access or account is suspended or removed.
 */

/**
 * @swagger
 * /api/customer/bookings:
 *   post:
 *     summary: Create a booking
 *     description: Submits a booking request to an artisan. The customer ID is obtained from the authenticated user's token. New bookings default to pending status.
 *     tags: [Customer]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - artisan_id
 *               - category_id
 *               - service_description
 *               - service_location
 *               - preferred_date
 *             properties:
 *               artisan_id:
 *                 type: integer
 *                 example: 1
 *               category_id:
 *                 type: integer
 *                 example: 1
 *               service_description:
 *                 type: string
 *                 minLength: 10
 *                 example: Repair a leaking kitchen pipe.
 *               service_location:
 *                 type: string
 *                 minLength: 5
 *                 example: Ikorodu, Lagos
 *               preferred_date:
 *                 type: string
 *                 format: date
 *                 example: '2027-01-15'
 *     responses:
 *       201:
 *         description: Booking request submitted successfully.
 *         content:
 *           application/json:
 *             example:
 *               message: Booking request submitted successfully.
 *               booking:
 *                 id: 25
 *                 customer_id: 12
 *                 artisan_id: 1
 *                 category_id: 1
 *                 service_description: Repair a leaking kitchen pipe.
 *                 service_location: Ikorodu, Lagos
 *                 preferred_date: '2027-01-15'
 *                 status: pending
 *                 created_at: '2026-12-13T20:00:00'
 *                 updated_at: '2026-12-13T20:00:00'
 *       400:
 *         description: Validation failed or invalid artisan or service category.
 *       401:
 *         description: Missing, invalid, expired or revoked authentication token.
 *       403:
 *         description: User does not have customer access or account is suspended or removed.
 *       500:
 *         description: Server error.
 *
 *   get:
 *     summary: Get customer bookings
 *     description: Retrieves bookings belonging to the authenticated customer, ordered by creation date with the newest first.
 *     tags: [Customer]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Customer bookings retrieved successfully.
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               count: 1
 *               bookings:
 *                 - id: 25
 *                   customer_id: 12
 *                   artisan_id: 1
 *                   category_id: 1
 *                   service_description: Repair a leaking kitchen pipe.
 *                   service_location: Ikorodu, Lagos
 *                   preferred_date: '2027-01-15'
 *                   status: pending
 *                   created_at: '2026-12-13T20:00:00'
 *                   updated_at: '2026-12-13T20:00:00'
 *                   artisan_name: Kay Sleek Concept
 *                   category_name: Plumbing
 *       401:
 *         description: Missing, invalid, expired or revoked authentication token.
 *       403:
 *         description: User does not have customer access or account is suspended or removed.
 *       500:
 *         description: Unable to retrieve customer bookings.
 */

/**
 * @swagger
 * /api/customer/reviews:
 *   post:
 *     summary: Submit a review
 *     description: Submits a review for a booking belonging to the authenticated customer. The booking must have completed status. Only one review is permitted per booking.
 *     tags: [Customer]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - booking_id
 *               - rating
 *             properties:
 *               booking_id:
 *                 type: integer
 *                 example: 25
 *               rating:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 5
 *                 example: 5
 *               comment:
 *                 type: string
 *                 maxLength: 1000
 *                 nullable: true
 *                 example: Excellent service. The artisan was professional.
 *     responses:
 *       201:
 *         description: Review submitted successfully.
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: Review submitted successfully.
 *               review:
 *                 id: 8
 *                 booking_id: 25
 *                 customer_id: 12
 *                 artisan_id: 1
 *                 rating: 5
 *                 comment: Excellent service. The artisan was professional.
 *                 created_at: '2026-12-13T20:00:00'
 *       400:
 *         description: Validation failed or booking does not belong to the customer or is not completed.
 *       401:
 *         description: Missing, invalid, expired or revoked authentication token.
 *       403:
 *         description: User does not have customer access or account is suspended or removed.
 *       409:
 *         description: A review has already been submitted for this booking.
 *       500:
 *         description: Unable to submit review.
 */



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