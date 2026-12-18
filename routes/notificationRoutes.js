
const express = require('express');
const router = express.Router();

const authenticateUser = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');

const {
    getNotifications,
    markNotificationRead,
    markAllNotificationsRead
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


/**
 * @swagger
 * /api/notifications/{notificationId}/read:
 *   put:
 *     summary: Mark one notification as read
 *     description: Marks a notification as read. Users can only update their own notifications. Repeated requests are safe.
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: notificationId
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *         description: ID of the notification.
 *     responses:
 *       200:
 *         description: Notification marked as read.
 *       400:
 *         description: Invalid notification ID.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: User role not permitted.
 *       404:
 *         description: Notification not found.
 *       500:
 *         description: Unable to mark notification as read.
 */

// Mark one notification as read.
router.put(
    '/:notificationId/read',
    authenticateUser,
    authorizeRoles('customer', 'artisan'),
    markNotificationRead
);


/**
 * @swagger
 * /api/notifications/read-all:
 *   put:
 *     summary: Mark all notifications as read
 *     description: Marks all unread notifications belonging to the authenticated customer or artisan as read.
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: All notifications marked as read.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: User role not permitted.
 *       500:
 *         description: Unable to mark all notifications as read.
 */

// Mark all notifications as read.
router.put(
    '/read-all',
    authenticateUser,
    authorizeRoles('customer', 'artisan'),
    markAllNotificationsRead
);

module.exports = router;
