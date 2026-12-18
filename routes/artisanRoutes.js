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
const {
    getPortfolio,
    uploadPortfolio,
    deletePortfolioImage
} = require('../controllers/artisanPortfolioController');
const { getDashboard } = require('../controllers/artisanDashboardController');

const uploadPortfolioImages = require('../middleware/uploadPortfolioImages');



/**
 * @swagger
 * tags:
 *   name: Artisan
 *   description: Artisan dashboard, profile, services, bookings, reviews and verification
 */


/**
 * @swagger
 * /api/artisan/dashboard:
 *   get:
 *     summary: Get artisan dashboard
 *     description: Returns booking statistics, services, portfolio images, reviews, average rating, verification status and unread notifications for the authenticated artisan.
 *     tags: [Artisan]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Artisan dashboard retrieved successfully.
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: Artisan dashboard retrieved successfully.
 *               dashboard:
 *                 artisan_profile_id: 5
 *                 business_name: Kay Sleek Concept
 *                 verification_status: approved
 *                 total_bookings: 10
 *                 pending_bookings: 2
 *                 accepted_bookings: 1
 *                 declined_bookings: 1
 *                 in_progress_bookings: 1
 *                 awaiting_customer_confirmation: 1
 *                 completion_disputed: 0
 *                 completed_bookings: 3
 *                 cancelled_bookings: 1
 *                 total_services: 2
 *                 total_portfolio_images: 4
 *                 total_reviews: 3
 *                 average_rating: 4.67
 *                 unread_notifications: 2
 *       401:
 *         description: Missing, invalid, expired or revoked authentication token.
 *       403:
 *         description: User does not have artisan access or account is suspended or removed.
 *       500:
 *         description: Failed to retrieve artisan dashboard.
 */


/**
 * @swagger
 * /api/artisan/profile:
 *   post:
 *     summary: Create artisan profile
 *     tags: [Artisan]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - business_name
 *               - years_of_experience
 *               - location
 *               - address
 *             properties:
 *               business_name:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 150
 *                 example: Kay Sleek Concept
 *               bio:
 *                 type: string
 *                 example: Professional home maintenance and repairs.
 *               years_of_experience:
 *                 type: integer
 *                 minimum: 0
 *                 maximum: 80
 *                 example: 5
 *               location:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 150
 *                 example: Ikorodu
 *               address:
 *                 type: string
 *                 minLength: 5
 *                 example: 15 Example Street, Ikorodu, Lagos
 *     responses:
 *       201:
 *         description: Artisan profile created successfully
 *       400:
 *         description: Invalid profile information
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Artisan access required
 *       409:
 *         description: Artisan profile already exists
 *
 *   get:
 *     summary: Get artisan profile
 *     tags: [Artisan]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Artisan profile retrieved successfully, including availability
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Artisan access required
 *       404:
 *         description: Artisan profile not found
 *
 *   put:
 *     summary: Update artisan profile
 *     description: Submit at least one profile field. Supplying availability replaces the existing availability schedule.
 *     tags: [Artisan]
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
 *               business_name:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 150
 *               bio:
 *                 type: string
 *               years_of_experience:
 *                 type: integer
 *                 minimum: 0
 *                 maximum: 80
 *               location:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 150
 *               address:
 *                 type: string
 *                 minLength: 5
 *               availability:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required:
 *                     - day_of_week
 *                     - start_time
 *                     - end_time
 *                   properties:
 *                     day_of_week:
 *                       type: string
 *                       enum: [Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday]
 *                     start_time:
 *                       type: string
 *                       pattern: '^([01][0-9]|2[0-3]):[0-5][0-9]$'
 *                       example: '09:00'
 *                     end_time:
 *                       type: string
 *                       pattern: '^([01][0-9]|2[0-3]):[0-5][0-9]$'
 *                       example: '17:00'
 *                     is_available:
 *                       type: boolean
 *                       default: true
 *     responses:
 *       200:
 *         description: Artisan profile updated successfully
 *       400:
 *         description: Invalid profile information
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Artisan access required
 *       404:
 *         description: Artisan profile not found
 */

/**
 * @swagger
 * /api/artisan/services:
 *   post:
 *     summary: Assign service categories to artisan
 *     description: Adds service categories to the artisan's existing assignments. Existing assignments are not removed.
 *     tags: [Artisan]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - category_ids
 *             properties:
 *               category_ids:
 *                 type: array
 *                 minItems: 1
 *                 uniqueItems: true
 *                 items:
 *                   type: integer
 *                   minimum: 1
 *                 example: [1, 2]
 *     responses:
 *       201:
 *         description: Service categories assigned successfully
 *       400:
 *         description: Invalid category IDs
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Artisan access required
 *       404:
 *         description: Artisan profile not found
 *
 *   get:
 *     summary: Get artisan service categories
 *     tags: [Artisan]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Artisan service categories retrieved successfully
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Artisan access required
 */

/**
 * @swagger
 * /api/artisan/bookings:
 *   get:
 *     summary: Get artisan bookings
 *     description: Retrieves bookings belonging to the authenticated artisan, newest first.
 *     tags: [Artisan]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Bookings retrieved successfully
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Artisan access required
 *       500:
 *         description: Unable to retrieve bookings
 */

/**
 * @swagger
 * /api/artisan/bookings/{bookingId}/respond:
 *   put:
 *     summary: Accept or decline a booking request
 *     tags: [Artisan]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: bookingId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Booking ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [accepted, declined]
 *                 example: accepted
 *     responses:
 *       200:
 *         description: Booking response submitted successfully
 *       400:
 *         description: Invalid booking status
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Artisan access required
 *       404:
 *         description: Booking not found or no longer pending
 *       500:
 *         description: Unable to process booking response
 */

/**
 * @swagger
 * /api/artisan/bookings/{bookingId}/status:
 *   put:
 *     summary: Update booking status
 *     description: Permitted transitions are accepted to in_progress, and in_progress to awaiting_customer_confirmation. Artisans cannot directly mark bookings as completed.
 *     tags: [Artisan]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: bookingId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Booking ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [in_progress, awaiting_customer_confirmation]
 *                 example: in_progress
 *     responses:
 *       200:
 *         description: Booking status updated successfully
 *       400:
 *         description: Invalid status or booking status transition
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Artisan access required
 *       500:
 *         description: Unable to update booking status
 */

/**
 * @swagger
 * /api/artisan/reviews:
 *   get:
 *     summary: Get artisan reviews and rating summary
 *     tags: [Artisan]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Reviews and rating summary retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 summary:
 *                   type: object
 *                   properties:
 *                     total_reviews:
 *                       type: string
 *                       example: '5'
 *                     average_rating:
 *                       type: string
 *                       example: '4.60'
 *                 reviews:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                       booking_id:
 *                         type: integer
 *                       rating:
 *                         type: integer
 *                         minimum: 1
 *                         maximum: 5
 *                       comment:
 *                         type: string
 *                         nullable: true
 *                       created_at:
 *                         type: string
 *                         format: date-time
 *                       customer_name:
 *                         type: string
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Artisan access required
 *       500:
 *         description: Unable to retrieve reviews
 */

/**
 * @swagger
 * /api/artisan/portfolio:
 *   get:
 *     summary: Get artisan portfolio images
 *     description: Retrieves portfolio images belonging to the authenticated artisan.
 *     tags: [Artisan]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Portfolio retrieved successfully
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Artisan access required
 *       500:
 *         description: Failed to retrieve portfolio
 */

/**
 * @swagger
 * /api/artisan/portfolio:
 *   post:
 *     summary: Upload artisan portfolio images
 *     description: Uploads up to 10 portfolio images per request. Accepted formats are JPG, PNG and WEBP. Each image must not exceed 1 MB.
 *     tags: [Artisan]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - images
 *             properties:
 *               images:
 *                 type: array
 *                 minItems: 1
 *                 maxItems: 10
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       201:
 *         description: Portfolio images uploaded successfully
 *       400:
 *         description: No images supplied or invalid image format
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Artisan access required
 *       404:
 *         description: Artisan profile not found
 *       500:
 *         description: Failed to upload portfolio images
 */

/**
 * @swagger
 * /api/artisan/portfolio/{imageId}:
 *   delete:
 *     summary: Delete an artisan portfolio image
 *     description: Deletes a portfolio image belonging to the authenticated artisan and removes its Cloudinary asset.
 *     tags: [Artisan]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: imageId
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *         description: Portfolio image ID
 *     responses:
 *       200:
 *         description: Portfolio image deleted successfully
 *       400:
 *         description: Invalid portfolio image ID
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Artisan access required
 *       404:
 *         description: Portfolio image not found
 *       500:
 *         description: Failed to delete portfolio image
 */


/**
 * @swagger
 * /api/artisan/verification:
 *   post:
 *     summary: Submit artisan verification documents
 *     description: Upload four required documents. Each file must be JPG, PNG or PDF and must not exceed 1 MB. A rejected application may be resubmitted; pending or approved applications cannot be resubmitted.
 *     tags: [Artisan]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - referee_name
 *               - referee_phone
 *               - service_details
 *               - government_id
 *               - selfie
 *               - proof_of_address
 *               - referee_id
 *             properties:
 *               referee_name:
 *                 type: string
 *                 minLength: 3
 *                 maxLength: 150
 *                 example: John Doe
 *               referee_phone:
 *                 type: string
 *                 minLength: 7
 *                 maxLength: 20
 *                 example: '08012345678'
 *               service_details:
 *                 type: string
 *                 minLength: 10
 *                 maxLength: 2000
 *                 example: I provide professional plumbing and pipe installation services.
 *               government_id:
 *                 type: string
 *                 format: binary
 *               selfie:
 *                 type: string
 *                 format: binary
 *               proof_of_address:
 *                 type: string
 *                 format: binary
 *               referee_id:
 *                 type: string
 *                 format: binary
 *     responses:
 *       201:
 *         description: Verification documents submitted successfully
 *       400:
 *         description: Invalid details or required documents missing
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Artisan access required
 *       404:
 *         description: Artisan profile not found
 *       409:
 *         description: Verification application already pending or approved
 *       500:
 *         description: Unable to submit verification documents
 */



// Artisan dashboard
router.get(
    '/dashboard',
    authenticateUser,
    authorizeRoles('artisan'),
    getDashboard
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

// Get artisan's portfolio
router.get(
    '/portfolio',
    authenticateUser,
    authorizeRoles('artisan'),
    getPortfolio
);


// Upload artisan portfolio images
router.post(
    '/portfolio',
    authenticateUser,
    authorizeRoles('artisan'),
    uploadPortfolioImages,
    uploadPortfolio
);


// Delete an artisan portfolio image
router.delete(
    '/portfolio/:imageId',
    authenticateUser,
    authorizeRoles('artisan'),
    deletePortfolioImage
);


module.exports = router;