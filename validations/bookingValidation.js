
const Joi = require('joi');

const bookingSchema = Joi.object({
    artisan_id: Joi.number().integer().positive().required(),
    category_id: Joi.number().integer().positive().required(),
    service_description: Joi.string().min(10).required(),
    service_location: Joi.string().min(5).required(),
    preferred_date: Joi.date().iso().min('now').required()
});

const completionDisputeSchema = Joi.object({
    description: Joi.string().trim().min(10).required(),
    evidence_url: Joi.string().uri().optional()
});

const cancellationSchema = Joi.object({
    reason: Joi.string()
        .trim()
        .min(5)
        .max(500)
        .required()
});

module.exports = {
    bookingSchema,
    completionDisputeSchema,
    cancellationSchema
};
