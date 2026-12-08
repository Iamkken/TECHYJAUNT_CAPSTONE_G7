const Joi = require('joi');

const subscribeSchema = Joi.object({
    plan_name: Joi.string()
        .valid('basic', 'standard', 'premium')
        .required()
});

module.exports = { subscribeSchema };