const Joi = require('joi');

const registerSchema = Joi.object({
    full_name: Joi.string().min(3).max(150).required(),
    email: Joi.string().email().max(150).required(),
    phone: Joi.string().min(7).max(20).required(),
    password: Joi.string().min(8).max(100).required(),
    role: Joi.string().valid('customer', 'artisan').required()
});

const loginSchema = Joi.object({
    email: Joi.string().email().max(150).required(),
    password: Joi.string().required()
});

module.exports = { registerSchema, loginSchema };