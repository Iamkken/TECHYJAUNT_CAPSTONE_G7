
const express = require('express');
const router = express.Router();

const { getArtisans } = require('../controllers/artisanSearchController');

router.get('/', getArtisans);



/**
 * @swagger
 * tags:
 *   name: Artisan Search
 *   description: Public artisan discovery and search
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
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 count:
 *                   type: integer
 *                   example: 2
 *                 artisans:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                         example: 1
 *                       business_name:
 *                         type: string
 *                         example: Kay Sleek Concept
 *                       bio:
 *                         type: string
 *                         nullable: true
 *                       years_of_experience:
 *                         type: integer
 *                         example: 5
 *                       location:
 *                         type: string
 *                         example: Ikorodu
 *                       verification_status:
 *                         type: string
 *                         example: approved
 *                       listing_priority:
 *                         type: integer
 *                         example: 3
 *                       service_categories:
 *                         type: array
 *                         items:
 *                           type: string
 *                         example: [Plumbing, Electrical]
 *                       availability:
 *                         type: array
 *                         items:
 *                           type: object
 *                           properties:
 *                             day_of_week:
 *                               type: string
 *                               example: Monday
 *                             start_time:
 *                               type: string
 *                               example: "09:00:00"
 *                             end_time:
 *                               type: string
 *                               example: "17:00:00"
 *                             is_available:
 *                               type: boolean
 *                               example: true
 *       500:
 *         description: Unable to retrieve artisans.
 */



module.exports = router;
