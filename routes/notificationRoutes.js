const express = require('express');
const router = express.Router();

const authenticateUser = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');

const {
    getNotifications
} = require('../controllers/notificationController');



/**
 * @swagger
 * /api/notifications:
 *   get:
 *     summary: Get my notifications
 *     description: Retrieves notifications belonging to the authenticated customer or artisan, newest first. Retrieving notifications does not mark them as read.
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Notifications retrieved successfully.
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
 *                 notifications:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                         example: 1
 *                       title:
 *                         type: string
 *                         example: Complaint Update
 *                       message:
 *                         type: string
 *                         example: Your complaint has been resolved.
 *                       is_read:
 *                         type: boolean
 *                         example: false
 *                       created_at:
 *                         type: string
 *                         format: date-time
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: User role not permitted.
 *       500:
 *         description: Unable to retrieve notifications.
 */



// Customers and artisans view their own notifications.
router.get(
    '/',
    authenticateUser,
    authorizeRoles('customer', 'artisan'),
    getNotifications
);

module.exports = router;