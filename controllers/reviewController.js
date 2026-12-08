
const { reviewSchema } = require('../validations/reviewValidation');
const { createReview } = require('../services/reviewService');

const submitReview = async (req, res) => {
    try {
        const { error, value } = reviewSchema.validate(req.body);

        if (error) {
            return res.status(400).json({
                success: false,
                message: error.details[0].message
            });
        }

        const review = await createReview(req.user.id, value);

        if (!review) {
            return res.status(400).json({
                success: false,
                message: 'Review not submitted. Ensure the booking belongs to you and is completed.'
            });
        }

        return res.status(201).json({
            success: true,
            message: 'Review submitted successfully.',
            review
        });

    } catch (error) {
        console.error('Review submission error:', error.message);

        if (error.code === '23505') {
            return res.status(409).json({
                success: false,
                message: 'A review has already been submitted for this booking.'
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Unable to submit review.'
        });
    }
};

module.exports = { submitReview };
