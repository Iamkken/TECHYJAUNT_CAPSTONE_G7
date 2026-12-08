
const { getArtisanReviews } = require('../services/artisanReviewService');

const getMyReviews = async (req, res) => {
    try {
        const result = await getArtisanReviews(req.user.id);

        return res.status(200).json({
            success: true,
            summary: result.summary,
            reviews: result.reviews
        });

    } catch (error) {
        console.error('Artisan review retrieval error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve reviews.'
        });
    }
};

module.exports = { getMyReviews };
