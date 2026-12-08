const { artisanProfileSchema, updateArtisanProfileSchema } = require('../validations/artisanProfileValidation');
const { createArtisanProfile, getArtisanProfile, updateArtisanProfile } = require('../services/artisanProfileService');

const createProfile = async (req, res) => {
    try {
        // Validate submitted profile information
        const { error, value } = artisanProfileSchema.validate(req.body);

        if (error) {
            return res.status(400).json({
                message: error.details[0].message
            });
        }

        // Create profile using the authenticated user's ID
        const profile = await createArtisanProfile(req.user.id, value);

        return res.status(201).json({
            message: 'Artisan profile created successfully.',
            profile
        });

    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({
                message: 'An artisan profile already exists for this account.'
            });
        }

        console.error(error.message);

        return res.status(500).json({
            message: 'Server error.'
        });
    }
};


const getProfile = async (req, res) => {
    try {
        const profile = await getArtisanProfile(req.user.id);

        if (!profile) {
            return res.status(404).json({
                message: 'Artisan profile not found.'
            });
        }

        return res.status(200).json({
            message: 'Artisan profile retrieved successfully.',
            profile
        });

    } catch (error) {
        console.error(error.message);

        return res.status(500).json({
            message: 'Server error.'
        });
    }
};


const updateProfile = async (req, res) => {
    try {
        const { error, value } = updateArtisanProfileSchema.validate(req.body);

        if (error) {
            return res.status(400).json({
                message: error.details[0].message
            });
        }

        const profile = await updateArtisanProfile(req.user.id, value);

        if (!profile) {
            return res.status(404).json({
                message: 'Artisan profile not found.'
            });
        }

        const updatedProfile = await getArtisanProfile(req.user.id);

        return res.status(200).json({
            message: 'Artisan profile updated successfully.',
            profile: updatedProfile
        });

    } catch (error) {
        console.error(error.message);

        return res.status(500).json({
            message: 'Server error.'
        });
    }
};


module.exports = { createProfile, getProfile, updateProfile };