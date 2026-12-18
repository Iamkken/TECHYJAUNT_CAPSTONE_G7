
const { getArtisanDashboard } = require('../services/artisanDashboardService');

// Get artisan dashboard metrics.
const getDashboard = async (req, res) => {
    try {
        const dashboard = await getArtisanDashboard(req.user.id);

        return res.status(200).json({
            success: true,
            message: 'Artisan dashboard retrieved successfully.',
            dashboard
        });

    } catch (error) {
        console.error('Get artisan dashboard error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to retrieve artisan dashboard.'
        });
    }
};

module.exports = {
    getDashboard
};
