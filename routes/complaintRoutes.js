
const express = require('express');
const router = express.Router();

const authenticateUser = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');

const {
    submitComplaint,
    getMyComplaintsController
} = require('../controllers/complaintController');



/**
 * @swagger
 * /api/complaints:
 *   post:
 *     summary: Submit a complaint
 *     description: Allows an authenticated customer or artisan to report another customer or artisan.
 *     tags: [Complaints]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - reported_user_id
 *               - subject
 *               - description
 *             properties:
 *               reported_user_id:
 *                 type: integer
 *                 example: 25
 *               booking_id:
 *                 type: integer
 *                 example: 12
 *               subject:
 *                 type: string
 *                 minLength: 3
 *                 maxLength: 150
 *                 example: Poor service delivery
 *               description:
 *                 type: string
 *                 minLength: 10
 *                 example: The artisan failed to complete the agreed work.
 *               evidence_url:
 *                 type: string
 *                 format: uri
 *                 example: https://example.com/evidence.jpg
 *     responses:
 *       201:
 *         description: Complaint submitted successfully.
 *       400:
 *         description: Validation error or invalid complaint participants.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: User role not permitted.
 *       500:
 *         description: Unable to submit complaint.
 *
 * /api/complaints/my-complaints:
 *   get:
 *     summary: Get my submitted complaints
 *     description: Retrieves complaints submitted by the authenticated customer or artisan.
 *     tags: [Complaints]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Complaints retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 total:
 *                   type: integer
 *                   example: 2
 *                 complaints:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                       reported_user_id:
 *                         type: integer
 *                       reported_user_name:
 *                         type: string
 *                       reported_user_role:
 *                         type: string
 *                         enum: [customer, artisan]
 *                       booking_id:
 *                         type: integer
 *                         nullable: true
 *                       subject:
 *                         type: string
 *                       description:
 *                         type: string
 *                       evidence_url:
 *                         type: string
 *                         nullable: true
 *                       status:
 *                         type: string
 *                       admin_action:
 *                         type: string
 *                         nullable: true
 *                       created_at:
 *                         type: string
 *                         format: date-time
 *                       updated_at:
 *                         type: string
 *                         format: date-time
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: User role not permitted.
 *       500:
 *         description: Unable to retrieve complaints.
 */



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
