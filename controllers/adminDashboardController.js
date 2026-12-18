
const { getAdminDashboard } = require('../services/adminDashboardService');

// Get admin dashboard metrics.
const getDashboard = async (req, res) => {
    try {
        const dashboard = await getAdminDashboard();

        return res.status(200).json({
            success: true,
            message: 'Admin dashboard retrieved successfully.',
            dashboard
        });

    } catch (error) {
        console.error('Get admin dashboard error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to retrieve admin dashboard.'
        });
    }
};

module.exports = {
    getDashboard
};
