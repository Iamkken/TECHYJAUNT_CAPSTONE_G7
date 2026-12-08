
const Joi = require('joi');

const artisanVerificationSchema = Joi.object({
    referee_name: Joi.string().min(3).max(150).required(),

    referee_phone: Joi.string().min(7).max(20).required(),

    service_details: Joi.string().min(10).max(2000).required()
});

module.exports = { artisanVerificationSchema };
