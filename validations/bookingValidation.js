
const Joi = require('joi');

const bookingSchema = Joi.object({
    artisan_id: Joi.number().integer().positive().required(),
    category_id: Joi.number().integer().positive().required(),
    service_description: Joi.string().min(10).required(),
    service_location: Joi.string().min(5).required(),
    preferred_date: Joi.date().iso().min('now').required()
});

module.exports = { bookingSchema };
