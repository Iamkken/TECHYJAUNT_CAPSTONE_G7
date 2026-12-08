const {
    getUserNotifications
} = require('../services/notificationService');

const getNotifications = async (req, res) => {
    try {
        const result = await getUserNotifications(req.user.id);

        return res.status(200).json(result);

    } catch (error) {
        console.error('Get notifications error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve notifications.'
        });
    }
};

module.exports = {
    getNotifications
};