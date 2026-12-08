const Joi = require('joi');

const serviceCategorySchema = Joi.object({
    name: Joi.string().min(2).max(100).required(),
    description: Joi.string().allow('').optional()
});

const updateServiceCategorySchema = Joi.object({
    name: Joi.string().min(2).max(100),
    description: Joi.string().allow('')
}).min(1);

module.exports = {
    serviceCategorySchema,
    updateServiceCategorySchema
};