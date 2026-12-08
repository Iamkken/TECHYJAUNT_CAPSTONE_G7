
const { bookingSchema } = require('../validations/bookingValidation');
const { createBooking, getCustomerBookings } = require('../services/bookingService');

const bookArtisan = async (req, res) => {
    try {
        const { error, value } = bookingSchema.validate(req.body);

        if (error) {
            return res.status(400).json({
                message: error.details[0].message
            });
        }

        const booking = await createBooking(req.user.id, value);

        return res.status(201).json({
            message: 'Booking request submitted successfully.',
            booking
        });

    } catch (error) {
        console.error(error.message);

        if (error.code === '23503') {
            return res.status(400).json({
                message: 'Invalid artisan or service category.'
            });
        }

        return res.status(500).json({
            message: 'Server error.'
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
        console.error('Customer booking retrieval error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve your bookings.'
        });
    }
};


module.exports = { bookArtisan, getMyBookings };
