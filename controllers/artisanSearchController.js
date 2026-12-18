
const searchArtisans = require('../services/artisanSearchService');
const getArtisanDetails = require('../services/artisanDetailService');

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

const getArtisanDetailsController = async (req, res) => {
    try {
        const artisanId = Number(req.params.artisanId);

        if (!Number.isInteger(artisanId) || artisanId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid artisan ID.'
            });
        }

        const artisan = await getArtisanDetails(artisanId);

        if (!artisan) {
            return res.status(404).json({
                success: false,
                message: 'Artisan not found.'
            });
        }

        return res.status(200).json({
            success: true,
            artisan
        });

    } catch (error) {
        console.error('Artisan details retrieval error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve artisan details.'
        });
    }
};

module.exports = {
    getArtisans,
    getArtisanDetailsController
};
