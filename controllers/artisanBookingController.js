
const { getArtisanBookings, respondToBooking, updateBookingStatus } = require('../services/artisanBookingService');

const getMyBookings = async (req, res) => {
    try {
        const bookings = await getArtisanBookings(req.user.id);

        return res.status(200).json({
            success: true,
            count: bookings.length,
            bookings
        });

    } catch (error) {
        console.error('Artisan booking retrieval error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve bookings.'
        });
    }
};



const respondToBookingRequest = async (req, res) => {
    try {
        const { status } = req.body;
        const { bookingId } = req.params;

        if (!['accepted', 'declined'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Status must be either accepted or declined.'
            });
        }

        const booking = await respondToBooking(
            req.user.id,
            bookingId,
            status
        );

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found or no longer pending.'
            });
        }

        return res.status(200).json({
            success: true,
            message: `Booking ${status} successfully.`,
            booking
        });

    } catch (error) {
        console.error('Booking response error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to process booking response.'
        });
    }
};



const changeBookingStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const { bookingId } = req.params;

        if (!['in_progress', 'awaiting_customer_confirmation'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Status must be in_progress or awaiting_customer_confirmation.'
            });
        }

        const booking = await updateBookingStatus(
            req.user.id,
            bookingId,
            status
        );

        if (!booking) {
            return res.status(400).json({
                success: false,
                message: 'Booking not found or invalid status transition.'
            });
        }

        return res.status(200).json({
            success: true,
            message: `Booking status updated to ${status}.`,
            booking
        });

    } catch (error) {
        console.error('Booking status update error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to update booking status.'
        });
    }
};



module.exports = {
    getMyBookings,
    respondToBookingRequest, changeBookingStatus
};


