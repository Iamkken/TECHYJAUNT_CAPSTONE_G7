
const swaggerJsdoc = require('swagger-jsdoc');

const options = {
    definition: {
        openapi: '3.0.0',

        info: {
            title: 'HomeTrust API Documentation',
            version: '1.0.0',
            description: 'API documentation for the HomeTrust application.'
        },

        servers: [
            {
                url: 'http://localhost:3011',
                description: 'Local development server'
            },
            {
                url: 'https://hometrust-backend-7wir.onrender.com',
                description: 'Production server'
            }
        ],

        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT'
                }
            }
        }
    },

    apis: ['./routes/*.js', './server.js']
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
