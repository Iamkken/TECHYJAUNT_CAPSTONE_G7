
const Joi = require('joi');

const requestResetSchema = Joi.object({
    email: Joi.string().email().max(150).required()
});

const verifyResetOtpSchema = Joi.object({
    email: Joi.string().email().max(150).required(),
    otp: Joi.string().length(6).pattern(/^[0-9]+$/).required()
});

const resetPasswordSchema = Joi.object({
    email: Joi.string().email().max(150).required(),
    reset_token: Joi.string().hex().length(64).required(),
    new_password: Joi.string().min(8).max(100).required()
});

module.exports = {
    requestResetSchema,
    verifyResetOtpSchema,
    resetPasswordSchema
};
