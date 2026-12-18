
const { updateCustomerProfileSchema } = require('../validations/customerProfileValidation');

const {
    getCustomerProfile,
    updateCustomerProfile
} = require('../services/customerProfileService');


const getProfile = async (req, res) => {
    try {
        const profile = await getCustomerProfile(req.user.id);

        if (!profile) {
            return res.status(404).json({
                success: false,
                message: 'Customer profile not found.'
            });
        }

        return res.status(200).json({
            success: true,
            profile
        });

    } catch (error) {
        console.error('Get customer profile error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve customer profile.'
        });
    }
};


const updateProfile = async (req, res) => {
    try {
        const { error, value } = updateCustomerProfileSchema.validate(req.body);

        if (error) {
            return res.status(400).json({
                success: false,
                message: error.details[0].message
            });
        }

        const profile = await updateCustomerProfile(req.user.id, value);

        if (!profile) {
            return res.status(404).json({
                success: false,
                message: 'Customer profile not found.'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Customer profile updated successfully.',
            profile
        });

    } catch (error) {
        console.error('Update customer profile error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to update customer profile.'
        });
    }
};


module.exports = {
    getProfile,
    updateProfile
};
