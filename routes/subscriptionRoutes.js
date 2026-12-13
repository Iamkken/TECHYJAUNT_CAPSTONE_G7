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



/**
 * @swagger
 * tags:
 *   name: Subscriptions
 *   description: Artisan subscription plans and Paystack payments
 */

/**
 * @swagger
 * /api/subscriptions/plans:
 *   get:
 *     summary: Get available subscription plans
 *     description: Public endpoint that retrieves available plans, prices and listing priorities.
 *     tags: [Subscriptions]
 *     responses:
 *       200:
 *         description: Subscription plans retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 plans:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       plan_name:
 *                         type: string
 *                         example: standard
 *                       amount:
 *                         type: number
 *                         example: 7500
 *                       listing_priority:
 *                         type: integer
 *                         example: 2
 *       500:
 *         description: Unable to retrieve subscription plans.
 */

/**
 * @swagger
 * /api/subscriptions/subscribe:
 *   post:
 *     summary: Submit a subscription request
 *     description: >
 *       Artisan-only endpoint. Checks the artisan profile and selected plan.
 *       The current implementation does not activate subscriptions through
 *       this endpoint. Use initialize-payment and verify-payment for paid plans.
 *     tags: [Subscriptions]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - plan_name
 *             properties:
 *               plan_name:
 *                 type: string
 *                 enum: [basic, standard, premium]
 *                 example: standard
 *     responses:
 *       200:
 *         description: Subscription request processed.
 *       400:
 *         description: >
 *           Invalid request, missing artisan profile, unknown plan,
 *           default Basic plan, or payment integration required.
 *       401:
 *         description: Authentication required or invalid token.
 *       403:
 *         description: Artisan permission required.
 *       500:
 *         description: Unable to process subscription.
 */

/**
 * @swagger
 * /api/subscriptions/initialize-payment:
 *   post:
 *     summary: Initialize a subscription payment
 *     description: >
 *       Initializes a Paystack transaction for a Standard or Premium
 *       subscription. Returns a payment URL and reference for the frontend.
 *     tags: [Subscriptions]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - plan_name
 *             properties:
 *               plan_name:
 *                 type: string
 *                 enum: [standard, premium]
 *                 example: standard
 *     responses:
 *       200:
 *         description: Payment initialized successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Payment initialized successfully.
 *                 payment_url:
 *                   type: string
 *                   format: uri
 *                   example: https://checkout.paystack.com/example
 *                 reference:
 *                   type: string
 *                   example: HTSUB1234567890abcdef123456
 *       400:
 *         description: Invalid subscription plan.
 *       401:
 *         description: Authentication required or invalid token.
 *       403:
 *         description: Artisan permission required.
 *       500:
 *         description: Unable to initialize subscription payment.
 */

/**
 * @swagger
 * /api/subscriptions/verify-payment:
 *   post:
 *     summary: Verify subscription payment
 *     description: >
 *       Verifies a Paystack transaction using its reference. The reference
 *       must belong to the authenticated artisan. A successful verification
 *       activates the subscription.
 *     tags: [Subscriptions]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - reference
 *             properties:
 *               reference:
 *                 type: string
 *                 example: HTSUB1234567890abcdef123456
 *     responses:
 *       200:
 *         description: Payment verified or previously processed successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Subscription activated successfully.
 *                 subscription:
 *                   type: object
 *                   properties:
 *                     plan_name:
 *                       type: string
 *                       example: standard
 *                     amount:
 *                       type: number
 *                       example: 7500
 *                     start_date:
 *                       type: string
 *                       format: date-time
 *                     expiry_date:
 *                       type: string
 *                       format: date-time
 *       400:
 *         description: >
 *           Missing or invalid reference, payment cannot be processed again,
 *           or Paystack transaction verification failed.
 *       401:
 *         description: Authentication required or invalid token.
 *       403:
 *         description: Artisan permission required.
 *       500:
 *         description: Unable to verify payment.
 */

/**
 * @swagger
 * /api/subscriptions/my-subscription:
 *   get:
 *     summary: Get my current subscription
 *     description: >
 *       Retrieves the authenticated artisan's current active paid subscription.
 *       If no active paid subscription exists, the artisan is returned with
 *       the default Basic plan.
 *     tags: [Subscriptions]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Subscription retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 subscription:
 *                   type: object
 *                   properties:
 *                     artisan_id:
 *                       type: integer
 *                       example: 1
 *                     plan_name:
 *                       type: string
 *                       example: basic
 *                     amount:
 *                       type: number
 *                       example: 0
 *                     listing_priority:
 *                       type: integer
 *                       example: 1
 *                     status:
 *                       type: string
 *                       example: default
 *                     start_date:
 *                       type: string
 *                       format: date-time
 *                       nullable: true
 *                     expiry_date:
 *                       type: string
 *                       format: date-time
 *                       nullable: true
 *       401:
 *         description: Authentication required or invalid token.
 *       403:
 *         description: Artisan permission required.
 *       404:
 *         description: Artisan profile not found.
 *       500:
 *         description: Unable to retrieve subscription.
 */



module.exports = router;