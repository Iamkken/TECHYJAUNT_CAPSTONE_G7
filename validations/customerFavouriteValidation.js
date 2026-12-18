
const Joi = require('joi')

const addFavouriteSchema = Joi.object({
    artisan_id: Joi.number()
        .integer()
        .positive()
        .required()
});

module.exports = {
    addFavouriteSchema
};