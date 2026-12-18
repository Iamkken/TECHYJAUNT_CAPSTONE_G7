const {
    bookingSchema,
    completionDisputeSchema, cancellationSchema
} = require('../validations/bookingValidation');

const {
    createBooking,
    getCustomerBookings,
    confirmBookingCompletion,
    disputeBookingCompletion,
    cancelCustomerBooking
} = require('../services/bookingService');

const bookArtisan = async (req, res) => {
    try {
        const { error, value } = bookingSchema.validate(req.body);

        if (error) {
            return res.status(400).json({
                success: false,
                message: error.details[0].message
            });
        }

        const booking = await createBooking(req.user.id, value);

        return res.status(201).json({
            success: true,
            message: 'Booking created successfully.',
            booking
        });
    } catch (error) {
        console.error('Book artisan error:', error);

        if (error.code === '23503') {
            return res.status(400).json({
                success: false,
                message: 'Invalid artisan or service category.'
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Unable to create booking.'
        });
    }
};

const getMyBookings = async (req, res) => {
    try {
        const bookings = await getCustomerBookings(req.user.id);

        return res.status(200).json({
            success: true,
            count: bookings.length,
            bookings
        });
    } catch (error) {
        console.error('Get customer bookings error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve bookings.'
        });
    }
};

const confirmCompletion = async (req, res) => {
    try {
        const bookingId = Number(req.params.bookingId);

        if (!Number.isInteger(bookingId) || bookingId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid booking ID.'
            });
        }

        const booking = await confirmBookingCompletion(
            req.user.id,
            bookingId
        );

        return res.status(200).json({
            success: true,
            message: 'Booking completion confirmed successfully.',
            booking
        });
    } catch (error) {
        console.error('Confirm booking completion error:', error);

        if (error.message === 'Booking not found.') {
            return res.status(404).json({
                success: false,
                message: error.message
            });
        }

        if (error.message === 'Booking is not awaiting customer confirmation.') {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Unable to confirm booking completion.'
        });
    }
};

const disputeCompletion = async (req, res) => {
    try {
        const bookingId = Number(req.params.bookingId);

        if (!Number.isInteger(bookingId) || bookingId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid booking ID.'
            });
        }

        const { error, value } = completionDisputeSchema.validate(req.body);

        if (error) {
            return res.status(400).json({
                success: false,
                message: error.details[0].message
            });
        }

        const result = await disputeBookingCompletion(
            req.user.id,
            bookingId,
            value
        );

        return res.status(201).json({
            success: true,
            message: 'Booking completion disputed successfully.',
            ...result
        });
    } catch (error) {
        console.error('Dispute booking completion error:', error);

        if (error.message === 'Booking not found.') {
            return res.status(404).json({
                success: false,
                message: error.message
            });
        }

        if (
            error.message === 'Booking is not awaiting customer confirmation.' ||
            error.message === 'An unresolved completion dispute already exists.'
        ) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Unable to dispute booking completion.'
        });
    }
};

const cancelBooking = async (req, res) => {
    try {
        const bookingId = Number(req.params.bookingId);

        const { error, value } = cancellationSchema.validate(req.body);

        if (error) {
            return res.status(400).json({
                success: false,
                message: error.details[0].message
            });
        }

        if (!Number.isInteger(bookingId) || bookingId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid booking ID.'
            });
        }

        const booking = await cancelCustomerBooking(
            req.user.id,
            bookingId,
            value.reason
        );

        return res.status(200).json({
            success: true,
            message: 'Booking cancelled successfully.',
            booking
        });
    } catch (error) {
        console.error('Cancel customer booking error:', error);

        if (error.message === 'Booking not found.') {
            return res.status(404).json({
                success: false,
                message: error.message
            });
        }

        if (error.message === 'Booking cannot be cancelled in its current status.') {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Unable to cancel booking.'
        });
    }
};

module.exports = {
    bookArtisan,
    getMyBookings,
    confirmCompletion,
    disputeCompletion,
    cancelBooking
};