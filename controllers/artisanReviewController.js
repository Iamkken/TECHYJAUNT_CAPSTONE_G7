
const {
    getArtisanReviews,
    getPublicArtisanReviews
} = require('../services/artisanReviewService');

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

const getPublicReviews = async (req, res) => {
    try {
        const artisanId = Number(req.params.artisanId);
        const page = req.query.page === undefined ? 1 : Number(req.query.page);
        const limit = req.query.limit === undefined ? 10 : Number(req.query.limit);

        if (!Number.isInteger(artisanId) || artisanId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid artisan ID.'
            });
        }

        if (
            !Number.isInteger(page) ||
            page < 1 ||
            !Number.isInteger(limit) ||
            limit < 1 ||
            limit > 50
        ) {
            return res.status(400).json({
                success: false,
                message: 'Page must be a positive integer and limit must be between 1 and 50.'
            });
        }

        const result = await getPublicArtisanReviews(
            artisanId,
            page,
            limit
        );

        if (!result) {
            return res.status(404).json({
                success: false,
                message: 'Artisan not found.'
            });
        }

        return res.status(200).json({
            success: true,
            summary: result.summary,
            pagination: result.pagination,
            reviews: result.reviews
        });

    } catch (error) {
        console.error('Public artisan reviews retrieval error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve artisan reviews.'
        });
    }
};

module.exports = {
    getMyReviews,
    getPublicReviews
};
