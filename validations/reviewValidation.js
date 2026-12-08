
const Joi = require('joi');

const reviewSchema = Joi.object({
    booking_id: Joi.number().integer().positive().required(),

    rating: Joi.number().integer().min(1).max(5).required(),

    comment: Joi.string().max(1000).allow('', null).optional()
});

module.exports = { reviewSchema };
