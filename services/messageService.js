
const pool = require('../config/db');

const ACTIVE_MESSAGING_STATUSES = [
    'accepted',
    'in_progress',
    'awaiting_customer_confirmation',
    'completion_disputed'
];

const createError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};


// Retrieve conversations belonging to the authenticated customer or artisan.
const getUserConversations = async (userId) => {
    const result = await pool.query(
        `SELECT
            c.id AS conversation_id,
            b.id AS booking_id,
            b.status AS booking_status,

            CASE
                WHEN b.customer_id = $1
                    THEN ap.business_name
                ELSE customer.full_name
            END AS other_participant_name,

            CASE
                WHEN b.customer_id = $1
                    THEN 'artisan'
                ELSE 'customer'
            END AS other_participant_role,

            last_message.message AS last_message,
            last_message.created_at AS last_message_at,

            COALESCE(unread.unread_count, 0)::INTEGER AS unread_count,

            c.created_at,
            c.updated_at

         FROM conversations c

         JOIN bookings b
            ON b.id = c.booking_id

         JOIN artisan_profiles ap
            ON ap.id = b.artisan_id

         JOIN users customer
            ON customer.id = b.customer_id

         LEFT JOIN LATERAL (
            SELECT
                m.message,
                m.created_at
            FROM messages m
            WHERE m.conversation_id = c.id
            ORDER BY m.created_at DESC, m.id DESC
            LIMIT 1
         ) last_message ON TRUE

         LEFT JOIN LATERAL (
            SELECT COUNT(*) AS unread_count
            FROM messages m
            WHERE m.conversation_id = c.id
              AND m.sender_id != $1
              AND m.read_at IS NULL
         ) unread ON TRUE

         WHERE b.customer_id = $1
            OR ap.user_id = $1

         ORDER BY
            COALESCE(last_message.created_at, c.created_at) DESC`,
        [userId]
    );

    return {
        success: true,
        total: result.rows.length,
        conversations: result.rows
    };
};


// Retrieve messages for a booking.
// Participants can still read conversation history after a booking closes.
const getBookingMessages = async (userId, bookingId) => {
    const bookingResult = await pool.query(
        `SELECT
            b.id,
            b.status
         FROM bookings b
         JOIN artisan_profiles ap
            ON ap.id = b.artisan_id
         WHERE b.id = $1
           AND (
                b.customer_id = $2
                OR ap.user_id = $2
           )`,
        [bookingId, userId]
    );

    if (bookingResult.rows.length === 0) {
        throw createError('Booking not found.', 404);
    }

    const booking = bookingResult.rows[0];

    const conversationResult = await pool.query(
        `SELECT id
         FROM conversations
         WHERE booking_id = $1`,
        [bookingId]
    );

    // No conversation exists until the first message is sent.
    if (conversationResult.rows.length === 0) {
        return {
            success: true,
            booking_id: bookingId,
            booking_status: booking.status,
            conversation_id: null,
            messages: []
        };
    }

    const conversationId = conversationResult.rows[0].id;

    const messageResult = await pool.query(
        `SELECT
            m.id,
            m.sender_id,
            u.full_name AS sender_name,
            m.message,
            m.created_at,
            m.read_at

         FROM messages m

         JOIN users u
            ON u.id = m.sender_id

         WHERE m.conversation_id = $1

         ORDER BY m.created_at ASC, m.id ASC`,
        [conversationId]
    );

    return {
        success: true,
        booking_id: bookingId,
        booking_status: booking.status,
        conversation_id: conversationId,
        total: messageResult.rows.length,
        messages: messageResult.rows
    };
};


// Send a message and create the conversation if it does not exist.
const sendBookingMessage = async (userId, bookingId, message) => {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // Lock the booking while checking its status and creating the message.
        const bookingResult = await client.query(
            `SELECT
                b.id,
                b.status
             FROM bookings b
             JOIN artisan_profiles ap
                ON ap.id = b.artisan_id
             WHERE b.id = $1
               AND (
                    b.customer_id = $2
                    OR ap.user_id = $2
               )
             FOR UPDATE OF b`,
            [bookingId, userId]
        );

        if (bookingResult.rows.length === 0) {
            throw createError('Booking not found.', 404);
        }

        const booking = bookingResult.rows[0];

        if (!ACTIVE_MESSAGING_STATUSES.includes(booking.status)) {
            throw createError(
                'Messaging is unavailable for this booking status.',
                403
            );
        }

        // Create one conversation per booking.
        await client.query(
            `INSERT INTO conversations (booking_id)
             VALUES ($1)
             ON CONFLICT (booking_id) DO NOTHING`,
            [bookingId]
        );

        const conversationResult = await client.query(
            `SELECT id
             FROM conversations
             WHERE booking_id = $1`,
            [bookingId]
        );

        const conversationId = conversationResult.rows[0].id;

        const messageResult = await client.query(
            `INSERT INTO messages (
                conversation_id,
                sender_id,
                message
             )
             VALUES ($1, $2, $3)
             RETURNING
                id,
                conversation_id,
                sender_id,
                message,
                created_at,
                read_at`,
            [conversationId, userId, message.trim()]
        );

        await client.query(
            `UPDATE conversations
             SET updated_at = CURRENT_TIMESTAMP
             WHERE id = $1`,
            [conversationId]
        );

        await client.query('COMMIT');

        return {
            success: true,
            message: 'Message sent successfully.',
            data: messageResult.rows[0]
        };

    } catch (error) {
        await client.query('ROLLBACK');
        throw error;

    } finally {
        client.release();
    }
};


// Mark messages received by the authenticated participant as read.
const markBookingMessagesAsRead = async (userId, bookingId) => {
    const bookingResult = await pool.query(
        `SELECT b.id
         FROM bookings b
         JOIN artisan_profiles ap
            ON ap.id = b.artisan_id
         WHERE b.id = $1
           AND (
                b.customer_id = $2
                OR ap.user_id = $2
           )`,
        [bookingId, userId]
    );

    if (bookingResult.rows.length === 0) {
        throw createError('Booking not found.', 404);
    }

    const conversationResult = await pool.query(
        `SELECT id
         FROM conversations
         WHERE booking_id = $1`,
        [bookingId]
    );

    if (conversationResult.rows.length === 0) {
        return {
            success: true,
            message: 'No messages to mark as read.',
            updated_count: 0
        };
    }

    const conversationId = conversationResult.rows[0].id;

    const result = await pool.query(
        `UPDATE messages
         SET read_at = CURRENT_TIMESTAMP
         WHERE conversation_id = $1
           AND sender_id != $2
           AND read_at IS NULL`,
        [conversationId, userId]
    );

    return {
        success: true,
        message: 'Messages marked as read.',
        updated_count: result.rowCount
    };
};


module.exports = {
    getUserConversations,
    getBookingMessages,
    sendBookingMessage,
    markBookingMessagesAsRead
};
