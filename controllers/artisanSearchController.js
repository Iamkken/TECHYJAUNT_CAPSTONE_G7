
const searchArtisans = require('../services/artisanSearchService');

const getArtisans = async (req, res) => {
    try {
        const { category, location } = req.query;

        const artisans = await searchArtisans(category, location);

        return res.status(200).json({
            success: true,
            count: artisans.length,
            artisans
        });

    } catch (error) {
        console.error('Artisan search error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve artisans.'
        });
    }
};

module.exports = {
    getArtisans
};
