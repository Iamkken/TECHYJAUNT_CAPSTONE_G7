const { serviceCategorySchema, updateServiceCategorySchema } = require('../validations/serviceCategoryValidation');
const {
    createServiceCategory, getAllServiceCategories, updateServiceCategory, deleteServiceCategory
} = require('../services/serviceCategoryService');


const createCategory = async (req, res) => {
    try {
        const { error, value } = serviceCategorySchema.validate(req.body);

        if (error) {
            return res.status(400).json({
                message: error.details[0].message
            });
        }

        const category = await createServiceCategory(value);

        return res.status(201).json({
            message: 'Service category created successfully.',
            category
        });

    } catch (error) {
        console.error(error.message);

        if (error.code === '23505') {
            return res.status(409).json({
                message: 'This service category already exists.'
            });
        }

        return res.status(500).json({
            message: 'Server error.'
        });
    }
};


const getAllCategories = async (req, res) => {
    try {
        const categories = await getAllServiceCategories();

        return res.status(200).json({
            message: 'Service categories retrieved successfully.',
            categories
        });

    } catch (error) {
        console.error(error.message);

        return res.status(500).json({
            message: 'Server error.'
        });
    }
};


const updateCategory = async (req, res) => {
    try {
        const { error, value } = updateServiceCategorySchema.validate(req.body);

        if (error) {
            return res.status(400).json({
                message: error.details[0].message
            });
        }

        const category = await updateServiceCategory(req.params.id, value);

        if (!category) {
            return res.status(404).json({
                message: 'Service category not found.'
            });
        }

        return res.status(200).json({
            message: 'Service category updated successfully.',
            category
        });

    } catch (error) {
        console.error(error.message);

        if (error.code === '23505') {
            return res.status(409).json({
                message: 'This service category already exists.'
            });
        }

        return res.status(500).json({
            message: 'Server error.'
        });
    }
};


const deleteCategory = async (req, res) => {
    try {
        const category = await deleteServiceCategory(req.params.id);

        if (!category) {
            return res.status(404).json({
                message: 'Service category not found.'
            });
        }

        return res.status(200).json({
            message: 'Service category deleted successfully.',
            category
        });

    } catch (error) {
        console.error(error.message);

        if (error.code === '23503') {
            return res.status(409).json({
                message: 'Cannot delete this category because it is linked to existing records.'
            });
        }

        return res.status(500).json({
            message: 'Server error.'
        });
    }
};


module.exports = {
    createCategory, getAllCategories, updateCategory, deleteCategory
};