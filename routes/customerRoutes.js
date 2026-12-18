
const express = require('express');
const router = express.Router();

const authenticateUser = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');

const {
    bookArtisan,
    getMyBookings,
    confirmCompletion,
    disputeCompletion,
    cancelBooking
} = require('../controllers/bookingController');

const { submitReview } = require('../controllers/reviewController');

const {
    getProfile,
    updateProfile
} = require('../controllers/customerProfileController');

const {
    getFavourites,
    addFavourite,
    removeFavourite
} = require('../controllers/customerFavouriteController');

const { getDashboard } = require('../controllers/customerDashboardController');


/**
 * @swagger
 * tags:
 *   name: Customer
 *   description: Customer dashboard, bookings, reviews, profiles and favourites
 */


/**
 * @swagger
 * /api/customer/dashboard:
 *   get:
 *     summary: Get customer dashboard
 *     description: Returns booking statistics, favourites, unread notifications and reviews belonging to the authenticated customer.
 *     tags: [Customer]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Customer dashboard retrieved successfully.
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: Customer dashboard retrieved successfully.
 *               dashboard:
 *                 total_bookings: 8
 *                 pending_bookings: 1
 *                 accepted_bookings: 1
 *                 declined_bookings: 0
 *                 in_progress_bookings: 1
 *                 awaiting_customer_confirmation: 1
 *                 completion_disputed: 0
 *                 completed_bookings: 3
 *                 cancelled_bookings: 1
 *                 total_favourites: 4
 *                 unread_notifications: 2
 *                 total_reviews: 3
 *       401:
 *         description: Missing, invalid, expired or revoked authentication token.
 *       403:
 *         description: User does not have customer access or account is suspended or removed.
 *       500:
 *         description: Failed to retrieve customer dashboard.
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
 * /api/customer/bookings/{bookingId}/cancel:
 *   put:
 *     summary: Cancel a booking
 *     description: Allows the customer who owns a booking to cancel it. Cancellation is permitted only when the booking status is pending or accepted. A cancellation reason is required and stored with the booking.
 *     tags: [Customer]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: bookingId
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *         description: ID of the booking to cancel.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - reason
 *             properties:
 *               reason:
 *                 type: string
 *                 minLength: 5
 *                 maxLength: 500
 *                 example: I no longer require the service.
 *     responses:
 *       200:
 *         description: Booking cancelled successfully.
 *       400:
 *         description: Invalid booking ID, invalid cancellation reason, or booking cannot be cancelled in its current status.
 *       401:
 *         description: Missing, invalid, expired or revoked authentication token.
 *       403:
 *         description: User does not have customer access or account is suspended or removed.
 *       404:
 *         description: Booking not found or does not belong to the customer.
 *       500:
 *         description: Unable to cancel booking.
 */


/**
 * @swagger
 * /api/customer/bookings/{bookingId}/confirm-completion:
 *   put:
 *     summary: Confirm booking completion
 *     description: Allows the customer who owns the booking to confirm that the artisan has completed the work. The booking must be awaiting_customer_confirmation. Confirmation changes its status to completed.
 *     tags: [Customer]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: bookingId
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID of the booking.
 *     responses:
 *       200:
 *         description: Booking completion confirmed successfully.
 *       400:
 *         description: Booking is not awaiting customer confirmation.
 *       401:
 *         description: Missing, invalid, expired or revoked authentication token.
 *       403:
 *         description: User does not have customer access or account is suspended or removed.
 *       404:
 *         description: Booking not found or does not belong to the customer.
 *       500:
 *         description: Unable to confirm booking completion.
 */

/**
 * @swagger
 * /api/customer/bookings/{bookingId}/dispute-completion:
 *   post:
 *     summary: Dispute booking completion
 *     description: Allows the customer who owns the booking to dispute reported completion. Creates a completion_dispute complaint and changes the booking status to completion_disputed. Only one completion dispute is permitted per booking.
 *     tags: [Customer]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: bookingId
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID of the booking.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - description
 *             properties:
 *               description:
 *                 type: string
 *                 minLength: 10
 *                 example: The artisan has not completed the agreed repair.
 *               evidence_url:
 *                 type: string
 *                 format: uri
 *                 example: https://example.com/evidence.jpg
 *     responses:
 *       201:
 *         description: Booking completion disputed successfully.
 *       400:
 *         description: Validation failed, booking is not awaiting customer confirmation, or a completion dispute already exists.
 *       401:
 *         description: Missing, invalid, expired or revoked authentication token.
 *       403:
 *         description: User does not have customer access or account is suspended or removed.
 *       404:
 *         description: Booking not found or does not belong to the customer.
 *       500:
 *         description: Unable to dispute booking completion.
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


/**
 * @swagger
 * /api/customer/profile:
 *   get:
 *     summary: Get customer profile
 *     description: Retrieves the authenticated customer's profile, including their city and area. Sensitive authentication fields are excluded.
 *     tags: [Customer]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Customer profile retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 profile:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                     full_name:
 *                       type: string
 *                     email:
 *                       type: string
 *                     phone:
 *                       type: string
 *                     city:
 *                       type: string
 *                       nullable: true
 *                     area:
 *                       type: string
 *                       nullable: true
 *                     role:
 *                       type: string
 *                       example: customer
 *                     created_at:
 *                       type: string
 *                       format: date-time
 *                     is_email_verified:
 *                       type: boolean
 *                     account_status:
 *                       type: string
 *       401:
 *         description: Missing, invalid, expired or revoked authentication token.
 *       403:
 *         description: User does not have customer access or account is suspended or removed.
 *       404:
 *         description: Customer profile not found.
 *       500:
 *         description: Unable to retrieve customer profile.
 *
 *   put:
 *     summary: Update customer profile
 *     description: Updates the authenticated customer's full name, phone number, city, area, or any combination of these fields. At least one field must be supplied.
 *     tags: [Customer]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             minProperties: 1
 *             properties:
 *               full_name:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 150
 *                 example: Kenneth Nwosu
 *               phone:
 *                 type: string
 *                 minLength: 7
 *                 maxLength: 20
 *                 example: '+2348012345678'
 *               city:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 100
 *                 example: Lagos
 *               area:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 100
 *                 example: Ikorodu
 *     responses:
 *       200:
 *         description: Customer profile updated successfully.
 *       400:
 *         description: Validation failed or no update fields supplied.
 *       401:
 *         description: Missing, invalid, expired or revoked authentication token.
 *       403:
 *         description: User does not have customer access or account is suspended or removed.
 *       404:
 *         description: Customer profile not found.
 *       500:
 *         description: Unable to update customer profile.
 */

/**
 * @swagger
 * /api/customer/favourites:
 *   get:
 *     summary: Get customer favourites
 *     description: Retrieves the authenticated customer's saved artisans. Only artisans who are approved and have verified their email are returned. Artisan business names and profile details are retrieved from their current profiles.
 *     tags: [Customer]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Customer favourites retrieved successfully.
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               count: 1
 *               favourites:
 *                 - id: 1
 *                   artisan_id: 1
 *                   business_name: Kay Sleek Concept
 *                   bio: Professional plumbing services.
 *                   location: Ikorodu
 *                   years_of_experience: 5
 *                   verification_status: approved
 *                   created_at: '2026-12-17T08:00:00'
 *       401:
 *         description: Missing, invalid, expired or revoked authentication token.
 *       403:
 *         description: User does not have customer access or account is suspended or removed.
 *       500:
 *         description: Unable to retrieve favourites.
 *
 *   post:
 *     summary: Add artisan to favourites
 *     description: Saves an eligible artisan to the authenticated customer's favourites. Only approved artisans with verified email addresses can be saved. Duplicate favourites are not permitted.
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
 *             properties:
 *               artisan_id:
 *                 type: integer
 *                 minimum: 1
 *                 example: 1
 *     responses:
 *       201:
 *         description: Artisan added to favourites successfully.
 *       400:
 *         description: Validation failed or invalid artisan ID.
 *       401:
 *         description: Missing, invalid, expired or revoked authentication token.
 *       403:
 *         description: User does not have customer access or account is suspended or removed.
 *       404:
 *         description: Artisan not found or not eligible for public discovery.
 *       409:
 *         description: Artisan is already in the customer's favourites.
 *       500:
 *         description: Unable to add artisan to favourites.
 *
 * /api/customer/favourites/{artisanId}:
 *   delete:
 *     summary: Remove artisan from favourites
 *     description: Removes an artisan from the authenticated customer's favourites. Customers can only remove their own saved artisans.
 *     tags: [Customer]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: artisanId
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *         description: ID of the artisan profile to remove.
 *     responses:
 *       200:
 *         description: Artisan removed from favourites successfully.
 *       400:
 *         description: Invalid artisan ID.
 *       401:
 *         description: Missing, invalid, expired or revoked authentication token.
 *       403:
 *         description: User does not have customer access or account is suspended or removed.
 *       404:
 *         description: Favourite not found.
 *       500:
 *         description: Unable to remove artisan from favourites.
 */


// Customer retrieves their profile
router.get(
    '/profile',
    authenticateUser,
    authorizeRoles('customer'),
    getProfile
);


// Customer updates their profile
router.put(
    '/profile',
    authenticateUser,
    authorizeRoles('customer'),
    updateProfile
);


// Customer retrieves their favourites
router.get(
    '/favourites',
    authenticateUser,
    authorizeRoles('customer'),
    getFavourites
);


// Customer adds an artisan to favourites
router.post(
    '/favourites',
    authenticateUser,
    authorizeRoles('customer'),
    addFavourite
);


// Customer removes an artisan from favourites
router.delete(
    '/favourites/:artisanId',
    authenticateUser,
    authorizeRoles('customer'),
    removeFavourite
);


// Customer dashboard
router.get(
    '/dashboard',
    authenticateUser,
    authorizeRoles('customer'),
    getDashboard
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


// Customer cancels a booking
router.put(
    '/bookings/:bookingId/cancel',
    authenticateUser,
    authorizeRoles('customer'),
    cancelBooking
);


// Customer confirms booking completion
router.put(
    '/bookings/:bookingId/confirm-completion',
    authenticateUser,
    authorizeRoles('customer'),
    confirmCompletion
);


// Customer disputes booking completion
router.post(
    '/bookings/:bookingId/dispute-completion',
    authenticateUser,
    authorizeRoles('customer'),
    disputeCompletion
);


// Customer submits a review
router.post(
    '/reviews',
    authenticateUser,
    authorizeRoles('customer'),
    submitReview
);


module.exports = router;
