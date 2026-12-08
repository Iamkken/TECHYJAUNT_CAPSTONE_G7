
const Joi = require('joi');

const complaintSchema = Joi.object({
    reported_user_id: Joi.number().integer().positive().required(),

    booking_id: Joi.number().integer().positive().optional(),

    subject: Joi.string().trim().min(3).max(150).required(),

    description: Joi.string().trim().min(10).required(),

    evidence_url: Joi.string().uri().optional()
});

const resolveComplaintSchema = Joi.object({
    status: Joi.string()
        .valid('dismissed', 'warning', 'suspended', 'removed')
        .required()
});

module.exports = {
    complaintSchema,
    resolveComplaintSchema
};
