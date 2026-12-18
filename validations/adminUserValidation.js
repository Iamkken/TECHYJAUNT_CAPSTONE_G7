
const Joi = require('joi');

const getAdminUsersSchema = Joi.object({
    page: Joi.number()
        .integer()
        .min(1)
        .default(1),

    limit: Joi.number()
        .integer()
        .min(1)
        .max(100)
        .default(10),

    role: Joi.string()
        .valid('customer', 'artisan', 'admin'),

    account_status: Joi.string()
        .valid('active', 'suspended', 'removed'),

    is_email_verified: Joi.boolean(),

    search: Joi.string()
        .trim()
        .max(150)
});

const updateUserStatusSchema = Joi.object({
    account_status: Joi.string()
        .valid('active', 'suspended')
        .required()
}).required();

module.exports = {
    getAdminUsersSchema,
    updateUserStatusSchema
};
