
const express = require('express');
const router = express.Router();

const authenticateUser = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');

const {
    getConversations,
    getMessages,
    sendMessage,
    markMessagesAsRead
} = require('../controllers/messageController');


/**
 * @swagger
 * tags:
 *   name: Messaging
 *   description: Booking-based customer and artisan messaging
 */


/**
 * @swagger
 * /api/messages/conversations:
 *   get:
 *     summary: Get my conversations
 *     description: Retrieves conversations belonging to the authenticated customer or artisan, including the other participant's name, latest message, booking status, and unread message count. Contact details are not exposed.
 *     tags: [Messaging]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Conversations retrieved successfully.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: User role not permitted.
 *       500:
 *         description: Unable to retrieve conversations.
 */


/**
 * @swagger
 * /api/messages/bookings/{bookingId}:
 *   get:
 *     summary: Get messages for a booking
 *     description: Retrieves the conversation history for a booking. Only the customer and artisan associated with the booking can access it. Existing history remains accessible after the booking is completed, declined, or cancelled. Returns an empty message list if no conversation exists.
 *     tags: [Messaging]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: bookingId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Booking ID.
 *     responses:
 *       200:
 *         description: Messages retrieved successfully.
 *       400:
 *         description: Invalid booking ID.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: User role not permitted.
 *       404:
 *         description: Booking not found or user is not a participant.
 *       500:
 *         description: Unable to retrieve messages.
 */


/**
 * @swagger
 * /api/messages/bookings/{bookingId}:
 *   post:
 *     summary: Send a booking message
 *     description: Sends a message to the other participant in a booking. A conversation is created automatically when the first message is sent. Messaging is available only when the booking status is accepted, in_progress, awaiting_customer_confirmation, or completion_disputed. Messaging is blocked for pending, completed, declined, and cancelled bookings.
 *     tags: [Messaging]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: bookingId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Booking ID.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - message
 *             properties:
 *               message:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 2000
 *                 example: Hello, I would like to confirm the service details.
 *     responses:
 *       201:
 *         description: Message sent successfully.
 *       400:
 *         description: Invalid booking ID or message.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: User role not permitted, or messaging is unavailable for this booking status.
 *       404:
 *         description: Booking not found or user is not a participant.
 *       500:
 *         description: Unable to send message.
 */


/**
 * @swagger
 * /api/messages/bookings/{bookingId}/read:
 *   put:
 *     summary: Mark received booking messages as read
 *     description: Marks unread messages sent by the other participant as read. Only the customer or artisan associated with the booking can perform this action.
 *     tags: [Messaging]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: bookingId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Booking ID.
 *     responses:
 *       200:
 *         description: Messages marked as read successfully.
 *       400:
 *         description: Invalid booking ID.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: User role not permitted.
 *       404:
 *         description: Booking not found or user is not a participant.
 *       500:
 *         description: Unable to mark messages as read.
 */


router.use(
    authenticateUser,
    authorizeRoles('customer', 'artisan')
);

router.get('/conversations', getConversations);

router.get('/bookings/:bookingId', getMessages);

router.post('/bookings/:bookingId', sendMessage);

router.put('/bookings/:bookingId/read', markMessagesAsRead);


module.exports = router;
