const { artisanServiceSchema } = require('../validations/artisanServiceValidation');

const {
    assignServicesToArtisan, getArtisanServices
} = require('../services/artisanServiceService');


const assignServices = async (req, res) => {
    try {
        const { error, value } = artisanServiceSchema.validate(req.body);

        if (error) {
            return res.status(400).json({
                message: error.details[0].message
            });
        }

        const services = await assignServicesToArtisan(
            req.user.id,
            value.category_ids
        );

        if (!services && services !== null) {
            return res.status(500).json({
                message: 'Unable to assign services.'
            });
        }

        if (services === null) {
            return res.status(404).json({
                message: 'Artisan profile not found.'
            });
        }

        return res.status(201).json({
            message: 'Service categories assigned successfully.',
            services
        });

    } catch (error) {
        console.error(error.message);

        if (error.code === '23503') {
            return res.status(400).json({
                message: 'One or more service category IDs do not exist.'
            });
        }

        return res.status(500).json({
            message: 'Server error.'
        });
    }
};


const getMyServices = async (req, res) => {
    try {
        const services = await getArtisanServices(req.user.id);

        return res.status(200).json({
            message: 'Artisan service categories retrieved successfully.',
            services
        });

    } catch (error) {
        console.error(error.message);

        return res.status(500).json({
            message: 'Server error.'
        });
    }
};


module.exports = {
    assignServices, getMyServices
};