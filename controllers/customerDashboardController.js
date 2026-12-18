
const { getCustomerDashboard } = require('../services/customerDashboardService');

// Get customer dashboard metrics.
const getDashboard = async (req, res) => {
    try {
        const dashboard = await getCustomerDashboard(req.user.id);

        return res.status(200).json({
            success: true,
            message: 'Customer dashboard retrieved successfully.',
            dashboard
        });

    } catch (error) {
        console.error('Get customer dashboard error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to retrieve customer dashboard.'
        });
    }
};

module.exports = {
    getDashboard
};
