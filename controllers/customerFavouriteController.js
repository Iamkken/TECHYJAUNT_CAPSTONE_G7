const { addFavouriteSchema } = require('../validations/customerFavouriteValidation');

const {
    getCustomerFavourites,
    addCustomerFavourite,
    removeCustomerFavourite
} = require('../services/customerFavouriteService');


// Retrieve customer's favourites.
const getFavourites = async (req, res) => {
    try {
        const favourites = await getCustomerFavourites(req.user.id);

        return res.status(200).json({
            success: true,
            count: favourites.length,
            favourites
        });

    } catch (error) {
        console.error('Get customer favourites error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve favourites.'
        });
    }
};


// Add an artisan to customer's favourites.
const addFavourite = async (req, res) => {
    try {
        const { error, value } = addFavouriteSchema.validate(req.body);

        if (error) {
            return res.status(400).json({
                success: false,
                message: error.details[0].message
            });
        }

        const favourite = await addCustomerFavourite(
            req.user.id,
            value.artisan_id
        );

        return res.status(201).json({
            success: true,
            message: 'Artisan added to favourites successfully.',
            favourite
        });

    } catch (error) {
        if (error.message === 'ARTISAN_NOT_AVAILABLE') {
            return res.status(404).json({
                success: false,
                message: 'Artisan not found or not eligible for public discovery.'
            });
        }

        if (
            error.message === 'FAVOURITE_ALREADY_EXISTS' ||
            error.code === '23505'
        ) {
            return res.status(409).json({
                success: false,
                message: 'Artisan is already in your favourites.'
            });
        }

        console.error('Add customer favourite error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to add artisan to favourites.'
        });
    }
};


// Remove an artisan from customer's favourites.
const removeFavourite = async (req, res) => {
    try {
        const artisanId = Number(req.params.artisanId);

        if (!Number.isInteger(artisanId) || artisanId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'A valid artisan ID is required.'
            });
        }

        const favourite = await removeCustomerFavourite(
            req.user.id,
            artisanId
        );

        if (!favourite) {
            return res.status(404).json({
                success: false,
                message: 'Favourite not found.'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Artisan removed from favourites successfully.'
        });

    } catch (error) {
        console.error('Remove customer favourite error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to remove artisan from favourites.'
        });
    }
};


module.exports = {
    getFavourites,
    addFavourite,
    removeFavourite
};