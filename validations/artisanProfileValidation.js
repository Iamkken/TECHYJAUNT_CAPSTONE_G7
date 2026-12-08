
const Joi = require('joi');

const availabilitySchema = Joi.object({
    day_of_week: Joi.string()
        .valid('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday')
        .required(),

    start_time: Joi.string()
        .pattern(/^(?:[01]\d|2[0-3]):[0-5]\d$/)
        .required(),

    end_time: Joi.string()
        .pattern(/^(?:[01]\d|2[0-3]):[0-5]\d$/)
        .required(),

    is_available: Joi.boolean().default(true)
}).custom((value, helpers) => {
    if (value.end_time <= value.start_time) {
        return helpers.error('any.invalid');
    }

    return value;
});

const artisanProfileSchema = Joi.object({
    business_name: Joi.string().min(2).max(150).required(),
    bio: Joi.string().allow('').optional(),
    years_of_experience: Joi.number().integer().min(0).max(80).required(),
    location: Joi.string().min(2).max(150).required(),
    address: Joi.string().min(5).required()
});

const updateArtisanProfileSchema = Joi.object({
    business_name: Joi.string().min(2).max(150),
    bio: Joi.string().allow(''),
    years_of_experience: Joi.number().integer().min(0).max(80),
    location: Joi.string().min(2).max(150),
    address: Joi.string().min(5),
    availability: Joi.array()
        .items(availabilitySchema)
        .unique('day_of_week')
}).min(1);

module.exports = {
    artisanProfileSchema,
    updateArtisanProfileSchema
};
