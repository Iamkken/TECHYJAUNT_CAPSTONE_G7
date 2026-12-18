const {
    getAdminUsers,
    updateUserStatus
} = require('../services/adminUserService');

const {
    getAdminUsersSchema,
    updateUserStatusSchema
} = require('../validations/adminUserValidation');


const getUsers = async (req, res) => {
    try {
        const { error, value } = getAdminUsersSchema.validate(
            req.query,
            { abortEarly: false, convert: true }
        );

        if (error) {
            return res.status(400).json({
                success: false,
                message: error.details.map(detail => detail.message)
            });
        }

        const result = await getAdminUsers(value);

        return res.status(200).json({
            success: true,
            message: 'Users retrieved successfully.',
            ...result
        });

    } catch (error) {
        console.error('Get admin users error:', error);

        return res.status(500).json({
            success: false,
            message: 'An error occurred while retrieving users.'
        });
    }
};


const changeUserStatus = async (req, res) => {
    try {
        const userId = Number(req.params.userId);

        if (!Number.isInteger(userId) || userId < 1) {
            return res.status(400).json({
                success: false,
                message: 'A valid user ID is required.'
            });
        }

        const { error, value } = updateUserStatusSchema.validate(
            req.body,
            { abortEarly: false }
        );

        if (error) {
            return res.status(400).json({
                success: false,
                message: error.details.map(detail => detail.message)
            });
        }

        const result = await updateUserStatus(
            userId,
            value.account_status,
            req.user.id
        );

        if (result.error) {
            return res.status(result.statusCode).json({
                success: false,
                message: result.error
            });
        }

        return res.status(200).json({
            success: true,
            message: `User account ${value.account_status} successfully.`,
            user: result.user
        });

    } catch (error) {
        console.error('Change user status error:', error);

        return res.status(500).json({
            success: false,
            message: 'An error occurred while updating the user account status.'
        });
    }
};


module.exports = {
    getUsers,
    changeUserStatus
};