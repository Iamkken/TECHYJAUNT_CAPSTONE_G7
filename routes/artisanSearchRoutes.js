
const express = require('express');
const router = express.Router();

const {
    getArtisans,
    getArtisanDetailsController
} = require('../controllers/artisanSearchController');

const {
    getPublicReviews
} = require('../controllers/artisanReviewController');

// Public artisan reviews
router.get('/:artisanId/reviews', getPublicReviews);

// Public artisan details
router.get('/:artisanId', getArtisanDetailsController);

// Public artisan search
router.get('/', getArtisans);

/**
 * @swagger
 * tags:
 *   name: Artisan Search
 *   description: Public artisan discovery, profiles and reviews
 */

/**
 * @swagger
 * /api/customer/artisans:
 *   get:
 *     summary: Search and retrieve verified artisans
 *     description: >
 *       Public endpoint that retrieves approved artisans whose email
 *       addresses are verified. Supports optional category and location
 *       filters. Results are ordered by active subscription listing
 *       priority, followed by newest profile creation date.
 *     tags: [Artisan Search]
 *     parameters:
 *       - in: query
 *         name: category
 *         required: false
 *         schema:
 *           type: string
 *         description: Filter by service category name. Partial, case-insensitive matching.
 *         example: Plumbing
 *       - in: query
 *         name: location
 *         required: false
 *         schema:
 *           type: string
 *         description: Filter by artisan location. Partial, case-insensitive matching.
 *         example: Ikorodu
 *     responses:
 *       200:
 *         description: Artisans retrieved successfully.
 *       500:
 *         description: Unable to retrieve artisans.
 */


/**
 * @swagger
 * /api/customer/artisans/{artisanId}:
 *   get:
 *     summary: Get public artisan details
 *     description: >
 *       Retrieves the public profile of an approved artisan whose email
 *       address is verified. Includes service categories, availability,
 *       portfolio images and review summary. Private account and address
 *       information are excluded.
 *     tags: [Artisan Search]
 *     parameters:
 *       - in: path
 *         name: artisanId
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *         description: Unique artisan profile ID.
 *         example: 1
 *     responses:
 *       200:
 *         description: Artisan details retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 artisan:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                       example: 1
 *                     business_name:
 *                       type: string
 *                       example: Kay Sleek Concept
 *                     bio:
 *                       type: string
 *                     years_of_experience:
 *                       type: integer
 *                       example: 5
 *                     location:
 *                       type: string
 *                       example: Ikorodu, Lagos
 *                     service_categories:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: integer
 *                           name:
 *                             type: string
 *                           description:
 *                             type: string
 *                           service_description:
 *                             type: string
 *                             nullable: true
 *                     availability:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           day_of_week:
 *                             type: string
 *                           start_time:
 *                             type: string
 *                           end_time:
 *                             type: string
 *                           is_available:
 *                             type: boolean
 *                     portfolio:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: integer
 *                           image_url:
 *                             type: string
 *                             format: uri
 *                           created_at:
 *                             type: string
 *                             format: date-time
 *                     total_reviews:
 *                       type: string
 *                       example: '1'
 *                     average_rating:
 *                       type: string
 *                       example: '5.00'
 *       400:
 *         description: Invalid artisan ID.
 *       404:
 *         description: Artisan not found or not publicly eligible.
 *       500:
 *         description: Unable to retrieve artisan details.
 */


/**
 * @swagger
 * /api/customer/artisans/{artisanId}/reviews:
 *   get:
 *     summary: Get public artisan reviews
 *     description: >
 *       Retrieves paginated customer reviews for an approved artisan
 *       whose email address is verified. Includes overall review count
 *       and average rating, independent of the requested page.
 *     tags: [Artisan Search]
 *     parameters:
 *       - in: path
 *         name: artisanId
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *         description: Unique artisan profile ID.
 *         example: 1
 *       - in: query
 *         name: page
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number.
 *       - in: query
 *         name: limit
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 50
 *           default: 10
 *         description: Number of reviews per page.
 *     responses:
 *       200:
 *         description: Artisan reviews retrieved successfully.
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
 *                       type: integer
 *                       example: 25
 *                     average_rating:
 *                       type: number
 *                       example: 4.6
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     current_page:
 *                       type: integer
 *                       example: 1
 *                     limit:
 *                       type: integer
 *                       example: 10
 *                     total_records:
 *                       type: integer
 *                       example: 25
 *                     total_pages:
 *                       type: integer
 *                       example: 3
 *                     has_next_page:
 *                       type: boolean
 *                       example: true
 *                     has_previous_page:
 *                       type: boolean
 *                       example: false
 *                 reviews:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                       rating:
 *                         type: integer
 *                       comment:
 *                         type: string
 *                         nullable: true
 *                       created_at:
 *                         type: string
 *                         format: date-time
 *                       customer_name:
 *                         type: string
 *       400:
 *         description: Invalid artisan ID or pagination parameters.
 *       404:
 *         description: Artisan not found or not publicly eligible.
 *       500:
 *         description: Unable to retrieve artisan reviews.
 */

module.exports = router;
