const Joi = require('joi');

const artisanServiceSchema = Joi.object({
    category_ids: Joi.array()
        .items(Joi.number().integer().positive())
        .min(1)
        .unique()
        .required()
});

module.exports = {
    artisanServiceSchema
};