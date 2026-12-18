const {
    getArtisanPortfolio,
    uploadArtisanPortfolioImages,
    deleteArtisanPortfolioImage
} = require('../services/artisanPortfolioService');

// Get artisan's portfolio
const getPortfolio = async (req, res) => {
    try {
        const images = await getArtisanPortfolio(req.user.id);

        return res.status(200).json({
            success: true,
            portfolio: images
        });

    } catch (error) {
        console.error('Get portfolio error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Failed to retrieve portfolio.'
        });
    }
};

// Upload portfolio images
const uploadPortfolio = async (req, res) => {
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Please select at least one image to upload.'
            });
        }

        const images = await uploadArtisanPortfolioImages(
            req.user.id,
            req.files
        );

        return res.status(201).json({
            success: true,
            message: 'Portfolio images uploaded successfully.',
            portfolio: images
        });

    } catch (error) {
        console.error('Upload portfolio error:', error.message);

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : 'Failed to upload portfolio images.'
        });
    }
};

// Delete a portfolio image
const deletePortfolioImage = async (req, res) => {
    try {
        const imageId = Number(req.params.imageId);

        if (!Number.isInteger(imageId) || imageId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'A valid portfolio image ID is required.'
            });
        }

        await deleteArtisanPortfolioImage(req.user.id, imageId);

        return res.status(200).json({
            success: true,
            message: 'Portfolio image deleted successfully.'
        });

    } catch (error) {
        console.error('Delete portfolio image error:', error.message);

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : 'Failed to delete portfolio image.'
        });
    }
};

module.exports = {
    getPortfolio,
    uploadPortfolio,
    deletePortfolioImage
};