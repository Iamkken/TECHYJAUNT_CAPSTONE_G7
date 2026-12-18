
const Joi = require('joi');

const updateCustomerProfileSchema = Joi.object({
    full_name: Joi.string()
        .trim()
        .min(2)
        .max(150),

    phone: Joi.string()
        .trim()
        .pattern(/^[0-9+()\-\s]{7,20}$/),

    city: Joi.string()
        .trim()
        .min(2)
        .max(100),

    area: Joi.string()
        .trim()
        .min(2)
        .max(100)
}).min(1);

module.exports = {
    updateCustomerProfileSchema
};
