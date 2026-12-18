
const {
    getUserConversations,
    getBookingMessages,
    sendBookingMessage,
    markBookingMessagesAsRead
} = require('../services/messageService');

const { sendMessageSchema } = require('../validations/messageValidation');


const getConversations = async (req, res) => {
    try {
        const result = await getUserConversations(req.user.id);

        return res.status(200).json(result);

    } catch (error) {
        console.error('Get conversations error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve conversations.'
        });
    }
};


const getMessages = async (req, res) => {
    try {
        const bookingId = Number(req.params.bookingId);

        if (!Number.isInteger(bookingId) || bookingId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid booking ID.'
            });
        }

        const result = await getBookingMessages(
            req.user.id,
            bookingId
        );

        return res.status(200).json(result);

    } catch (error) {
        console.error('Get messages error:', error.message);

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : 'Unable to retrieve messages.'
        });
    }
};


const sendMessage = async (req, res) => {
    try {
        const bookingId = Number(req.params.bookingId);

        if (!Number.isInteger(bookingId) || bookingId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid booking ID.'
            });
        }

        const { error, value } = sendMessageSchema.validate(req.body);

        if (error) {
            return res.status(400).json({
                success: false,
                message: error.details[0].message
            });
        }

        const result = await sendBookingMessage(
            req.user.id,
            bookingId,
            value.message
        );

        return res.status(201).json(result);

    } catch (error) {
        console.error('Send message error:', error.message);

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : 'Unable to send message.'
        });
    }
};


const markMessagesAsRead = async (req, res) => {
    try {
        const bookingId = Number(req.params.bookingId);

        if (!Number.isInteger(bookingId) || bookingId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid booking ID.'
            });
        }

        const result = await markBookingMessagesAsRead(
            req.user.id,
            bookingId
        );

        return res.status(200).json(result);

    } catch (error) {
        console.error('Mark messages as read error:', error.message);

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : 'Unable to mark messages as read.'
        });
    }
};


module.exports = {
    getConversations,
    getMessages,
    sendMessage,
    markMessagesAsRead
};
